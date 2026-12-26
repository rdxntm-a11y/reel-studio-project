#!/usr/bin/env python3
import argparse
import json
import math
import re
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROJECT = ROOT / "projects" / "roopkund"
OUT = ROOT / "public" / "documentary" / "roopkund" / "audio"
VO_SRC = ROOT / "public" / "documentary" / "roopkund" / "vo.wav"
VOICE_TEXT = PROJECT / "script" / "voice.txt"
EVIDENCE = json.loads((PROJECT / "evidence.json").read_text(encoding="utf-8"))
RIGHTS = [
    json.loads(line)
    for line in (PROJECT / "rights.jsonl").read_text(encoding="utf-8").strip().split("\n")
    if line.strip()
]

SR = 44100
FPS = 30
OPENING_BREATH = 0.25
RESOLVE_TAIL = 2.60
SILENCE_OVERRIDES = {
    2: 0.20,
    4: 0.75,
    8: 0.70,
    10: 0.52,
    12: 0.38,
    13: 0.50,
    15: 0.45,
    16: 0.38,
    19: 0.52,
    23: 0.38,
    24: 0.55,
    28: 0.60,
}
TRACK = OUT / "track.mp3"
CHECK = OUT / "check.json"


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


def run(cmd):
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if p.returncode != 0:
        raise RuntimeError("ffmpeg failed: " + p.stderr[-1500:])
    return p


def write_wav(path: Path, samples):
    path.parent.mkdir(parents=True, exist_ok=True)
    data = bytearray()
    for s in samples:
        data += struct.pack("<h", int(clamp(s) * 32767))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(data))


def read_wav_mono(path: Path):
    with wave.open(str(path), "rb") as wf:
        rate = wf.getframerate()
        channels = wf.getnchannels()
        width = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())
    if width != 2:
        raise ValueError("audio must be 16-bit PCM WAV")
    vals = struct.unpack("<" + "h" * (len(raw) // 2), raw)
    if channels == 1:
        mono = [v / 32768.0 for v in vals]
    else:
        mono = [sum(vals[i : i + channels]) / (channels * 32768.0) for i in range(0, len(vals), channels)]
    if rate != SR:
        step = rate / SR
        mono = [mono[min(len(mono) - 1, int(i * step))] for i in range(int(len(mono) / step))]
    return mono


def lcg_noise(n, amp, seed):
    x = seed & 0xFFFFFFFF
    out = []
    for _ in range(n):
        x = (1103515245 * x + 12345) & 0x7FFFFFFF
        out.append((x / 0x3FFFFFFF - 1.0) * amp)
    return out


def lowpass(samples, alpha):
    y = 0.0
    out = []
    for s in samples:
        y += alpha * (s - y)
        out.append(y)
    return out


def env_fade(n, fade_in=0.01, fade_out=0.05):
    fi = max(1, int(SR * fade_in))
    fo = max(1, int(SR * fade_out))
    out = [1.0] * n
    for i in range(min(fi, n)):
        out[i] = i / fi
    for i in range(min(fo, n)):
        out[n - 1 - i] = min(out[n - 1 - i], i / fo)
    return out


def norm(samples, peak=0.9):
    m = max((abs(s) for s in samples), default=1.0)
    if m == 0:
        return samples
    scale = peak / m
    return [s * scale for s in samples]


def detect_silences(path: Path):
    p = run([
        "ffmpeg", "-hide_banner", "-i", str(path),
        "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-",
    ])
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", p.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", p.stderr)]
    return list(zip(starts, ends))


def split_blocks(samples, silences):
    blocks = []
    cur = 0
    for sa, sb in silences:
        a = int(round(sa * SR))
        b = int(round(sb * SR))
        if a > cur:
            blocks.append(("speech", cur, a, None))
        if b > a:
            blocks.append(("silence", a, b, len(blocks)))
        cur = b
    if cur < len(samples):
        blocks.append(("speech", cur, len(samples), None))
    return blocks


def paced_voice(samples, silences):
    blocks = split_blocks(samples, silences)
    n_silences = sum(1 for b in blocks if b[0] == "silence")
    assert n_silences == len(silences), (n_silences, len(silences))
    out = []
    transform = []
    cursor = 0.0
    pad_in = [0.0] * int(round(OPENING_BREATH * SR))
    if pad_in:
        out.extend(pad_in)
        cursor += OPENING_BREATH
    si = 0
    for kind, a, b, _ in blocks:
        chunk = samples[a:b]
        old_start, old_end = a / SR, b / SR
        if kind == "speech":
            out.extend(chunk)
            new_start, new_end = cursor, cursor + len(chunk) / SR
            if len(chunk) == 0:
                new_start = new_end = cursor
        else:
            target = SILENCE_OVERRIDES.get(si)
            if target is None:
                new_len = (b - a) / SR
            else:
                new_len = target
            n = int(round(new_len * SR))
            mid = len(chunk) // 2
            if n >= len(chunk):
                extra = n - len(chunk)
                chunk = chunk[:mid] + [0.0] * extra + chunk[mid:]
            else:
                drop = len(chunk) - n
                left = drop // 2
                chunk = chunk[: max(0, mid - left)] + chunk[mid + (drop - left) :]
            out.extend(chunk)
            new_start, new_end = cursor, cursor + len(chunk) / SR
            si += 1
        transform.append((old_start, old_end, new_start, new_end))
        cursor = new_end
    tail = [0.0] * int(round(RESOLVE_TAIL * SR))
    out.extend(tail)
    return out, transform, cursor + RESOLVE_TAIL


def map_time(transform, t):
    for os, oe, ns, ne in transform:
        if os <= t <= oe:
            if oe == os:
                return ns
            return ns + (t - os) / (oe - os) * (ne - ns)
    return t


def align_words(transform):
    text = VOICE_TEXT.read_text(encoding="utf-8").strip().replace("\n", " ")
    words = text.split()
    speech_spans = [transform[i] for i in range(0, len(transform), 2) if transform[i][1] - transform[i][0] > 0.08]
    wlen = [max(1, len(w)) for w in words]
    tot_d = sum(oe - os for os, oe, _, _ in speech_spans)
    tot_w = sum(wlen)
    punct = {i + 1 for i, w in enumerate(words) if re.search(r"[।,?—]$", w)}
    S, W = len(speech_spans), len(words)
    INF = 1e18
    dp = [[INF] * (W + 1) for _ in range(S + 1)]
    prev = [[None] * (W + 1) for _ in range(S + 1)]
    dp[0][0] = 0.0
    for s in range(1, S + 1):
        dcur = sum(oe - os for os, oe, _, _ in speech_spans[:s]) / tot_d
        for w in range(s, W - (S - s) + 1):
            pw = sum(wlen[:w]) / tot_w
            cost = (dcur - pw) ** 2 * 1000 - (0.35 if w - 1 in punct else 0)
            best, bi = INF, None
            for wp in range(s - 1, w):
                if dp[s - 1][wp] + cost < best:
                    best, bi = dp[s - 1][wp] + cost, wp
            dp[s][w] = best
            prev[s][w] = bi
    bounds = []
    w = W
    for s in range(S, 0, -1):
        wp = prev[s][w]
        bounds.append((s - 1, wp, w))
        w = wp
    bounds.reverse()
    out = []
    for s, a, b in bounds:
        os, oe, ns, ne = speech_spans[s]
        sw = sum(wlen[a:b])
        c = 0
        for i in range(a, b):
            t0 = map_time(transform, os + (oe - os) * c / sw)
            c += wlen[i]
            t1 = map_time(transform, os + (oe - os) * c / sw)
            out.append({"word": words[i], "start": round(t0, 3), "end": round(t1, 3)})
    return out


def phrase_span(words, phrase):
    pw = phrase.split()
    for i in range(len(words) - len(pw) + 1):
        if [w["word"] for w in words[i : i + len(pw)]] == pw:
            return words[i]["start"], words[i + len(pw) - 1]["end"]
    raise ValueError(f"phrase not found in aligned words: {phrase}")


def make_bgm(N, pivots, duration):
    bed = [0.0] * N
    p1, p2, p3, p4 = [p["start"] for p in pivots]
    for i in range(N):
        t = i / SR
        if t < p1:
            if t < 7.4:
                drone = 0.28 * math.sin(2 * math.pi * 46 * t) + 0.12 * math.sin(2 * math.pi * 92 * t + 0.2)
                pulse = 0.72 + 0.28 * (0.5 + 0.5 * math.sin(2 * math.pi * 1.7 * t))
                tick = 0.028 * math.sin(2 * math.pi * 920 * t) * math.exp(-18 * ((t * 3.6) % 1.0))
                v = (drone * pulse + tick) * 1.05
            else:
                bar = (t * 1.8) % 1.0
                pulse = 0.78 + 0.22 * math.exp(-6 * bar)
                bass = 0.21 * math.sin(2 * math.pi * 58.27 * t) + 0.09 * math.sin(2 * math.pi * 116.54 * t)
                mid = 0.06 * math.sin(2 * math.pi * 174.61 * t) * (0.6 + 0.4 * math.sin(2 * math.pi * 0.22 * t))
                v = bass * pulse + mid
        elif t < p3:
            bar = (t * 2.1) % 1.0
            pulse = 0.74 + 0.26 * math.exp(-7 * bar)
            bass = 0.24 * math.sin(2 * math.pi * 65.41 * t) + 0.10 * math.sin(2 * math.pi * 130.81 * t)
            arp = 0.05 * math.sin(2 * math.pi * 196.0 * t) * (0.5 + 0.5 * math.sin(2 * math.pi * 0.4 * t))
            v = bass * pulse + arp
        elif t < p4:
            bass = 0.19 * math.sin(2 * math.pi * 73.42 * t) + 0.08 * math.sin(2 * math.pi * 146.83 * t)
            pad = 0.10 * math.sin(2 * math.pi * 220.0 * t) + 0.06 * math.sin(2 * math.pi * 293.66 * t)
            v = (bass + pad) * (0.85 + 0.15 * math.sin(2 * math.pi * 0.2 * t))
        else:
            pad = (
                0.17 * math.sin(2 * math.pi * 130.81 * t)
                + 0.13 * math.sin(2 * math.pi * 164.81 * t)
                + 0.10 * math.sin(2 * math.pi * 196.0 * t)
                + 0.04 * math.sin(2 * math.pi * 261.63 * t)
            )
            v = pad * (0.86 + 0.14 * math.sin(2 * math.pi * 0.16 * t))
        bed[i] = v
    texture = lowpass(lcg_noise(N, 0.10, 2000), 0.010)
    bed = [b + t * 0.55 for b, t in zip(bed, texture)]
    for center in (p1 - 0.10, p2 - 0.08, p3 - 0.10, p4 - 0.10):
        c = int(center * SR)
        half = int(0.22 * SR)
        for i in range(max(0, c - half), min(N, c + half)):
            d = abs(i - c) / half
            bed[i] *= 0.24 + 0.76 * d
    fade = env_fade(N, fade_in=0.4, fade_out=1.6)
    return [b * f for b, f in zip(norm(bed, 0.46), fade)]


def make_sfx(kind):
    if kind == "sub_hit":
        dur = 1.0
        n = int(SR * dur)
        out = []
        for i in range(n):
            t = i / SR
            out.append(
                math.sin(2 * math.pi * (62 * math.exp(-2.2 * t) + 34) * t) * math.exp(-3.2 * t) * 1.12
                + math.sin(2 * math.pi * 160 * t) * math.exp(-8.0 * t) * 0.45
                + math.sin(2 * math.pi * 95 * t) * math.exp(-18.0 * t) * 0.5
            )
        noise = lowpass(lcg_noise(n, 0.22, 33), 0.03)
        return norm([o + noise[i] * math.exp(-10 * i / SR) for i, o in enumerate(out)], 0.98)
    if kind == "stamp":
        dur = 0.36
        n = int(SR * dur)
        noise = lowpass(lcg_noise(n, 0.45, 7), 0.08)
        out = []
        for i in range(n):
            t = i / SR
            freq = 135 * math.exp(-18 * t) + 48
            out.append(math.sin(2 * math.pi * freq * t) * math.exp(-10.5 * t) + math.exp(-140 * t) * 0.9 + noise[i] * math.exp(-18 * t))
        return norm(out, 0.98)
    if kind == "whoosh":
        dur = 0.45
        n = int(SR * dur)
        noise = lowpass(lcg_noise(n, 0.7, 11), 0.10)
        lp = lowpass(noise, 0.015)
        out = []
        for i in range(n):
            t = i / SR
            env = math.sin(math.pi * min(1.0, t / dur)) ** 1.6
            out.append((noise[i] - lp[i] + math.sin(2 * math.pi * (220 + 520 * t) * t) * 0.08) * env)
        return norm(out, 0.8)
    if kind == "paper":
        dur = 0.45
        n = int(SR * dur)
        raw = lcg_noise(n, 0.55, 21)
        noise = [s - l for s, l in zip(raw, lowpass(raw, 0.18))]
        out = []
        for i in range(n):
            t = i / SR
            e = math.exp(-((t - 0.07) / 0.035) ** 2) + 0.8 * math.exp(-((t - 0.20) / 0.05) ** 2) + 0.35 * math.exp(-((t - 0.33) / 0.03) ** 2)
            out.append(noise[i] * e)
        return norm(out, 0.72)
    if kind == "riser":
        dur = 0.7
        n = int(SR * dur)
        noise = lowpass(lcg_noise(n, 0.35, 31), 0.05)
        out = []
        for i in range(n):
            p = i / n
            freq = 180 + 1400 * (p ** 1.6)
            out.append((math.sin(2 * math.pi * freq * i / SR) * 0.45 + noise[i] * 0.5) * (p ** 1.8))
        return norm(out, 0.75)
    if kind == "tick":
        n = int(SR * 0.055)
        out = []
        for i in range(n):
            t = i / SR
            click = math.exp(-120 * t) * (1.0 if i % 2 == 0 else -1.0) * 0.25
            tone = (math.sin(2 * math.pi * 1800 * t) * 0.7 + math.sin(2 * math.pi * 900 * t) * 0.2) * math.exp(-70 * t)
            out.append(tone + click)
        return norm(out, 0.55)
    if kind == "chime":
        dur = 0.8
        n = int(SR * dur)
        out = []
        for i in range(n):
            t = i / SR
            e = math.exp(-4.2 * t)
            out.append((math.sin(2 * math.pi * 1046.5 * t) * 0.55 + math.sin(2 * math.pi * 1567.98 * t) * 0.25 + math.sin(2 * math.pi * 2093.0 * t) * 0.12) * e)
        return norm(out, 0.7)
    return []


def mix_at(bed, sfx, start_sec, gain):
    start = int(round(start_sec * SR))
    if start < 0 or start >= len(bed):
        return
    for i, v in enumerate(sfx):
        idx = start + i
        if idx >= len(bed):
            break
        bed[idx] += v * gain


def loudness_pass(path: Path):
    p = run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-",
    ])
    matches = re.findall(r"\{\s*\"input_i\".*?\}", p.stderr, re.S)
    return json.loads(matches[-1]) if matches else None


def build_scene_script(info):
    words = info["words"]
    pivots = {p["id"]: p for p in info["pivots"]}
    frames = info["duration_frames"]
    credit_for = {r["file"]: r["credit"] for r in RIGHTS}

    def frame_of(t):
        return max(0, min(frames - 1, int(round(t * FPS))))

    def span(phrase, pad_before=0.0, pad_after=0.0):
        a, b = phrase_span(words, phrase)
        return frame_of(a - pad_before), frame_of(b + pad_after)

    setup_start = 0
    p1 = frame_of(pivots["contradiction"]["start"])
    p2 = frame_of(pivots["origin"]["start"])
    p3 = frame_of(pivots["timeline"]["start"])
    p4 = frame_of(pivots["verdict"]["start"])
    count_a, count_b = span("अड़तीस सैंपल में तेईस साउथ एशियन, चौदह ईस्टर्न मेडिटेरेनियन, और एक साउथईस्ट एशियन निकला।")
    diet_a, _ = span("उनका खाना तक अलग था।")
    cta_a, _ = span("इसे सेव करो, शेयर करो, और फ़ॉलो करो।")
    south_a, _ = span("तेईस साउथ एशियन,")
    med_a, _ = span("चौदह ईस्टर्न मेडिटेरेनियन,")
    sea_a, _ = span("और एक साउथईस्ट एशियन निकला।")
    early_a, _ = span("करीब आठ सौ")
    late_a, _ = span("अठारह सौ ईस्वी,")

    beats = [
        {
            "id": "hook",
            "from": 0,
            "to": frame_of(7.4),
            "kind": "hook",
            "format": "COMMON_BELIEF",
            "kicker": "COMMON BELIEF / ROOPKUND",
            "headline": "600 कंकाल,\nएक हेलस्टॉर्म?",
            "detail": "यही कहानी सदियों से चल रही है — पर डीएनए ने सब पलट दिया",
            "stat": "5,029 m · ~40 m WIDE",
            "stat_label": "CHAMOLI, UTTARAKHAND · BELOW TRISUL",
            "source_ids": ["harney2019", "uttarakhand_master_plan", "uttarakhand_roopkund_trek"],
            "accent": "crimson",
            "cue_frame": 0,
            "visual": "roopkund_lake_2014.jpg",
            "credit": credit_for["roopkund_lake_2014.jpg"],
            "disputed_label": "",
        },
        {
            "id": "setup_place",
            "from": frame_of(7.4),
            "to": frame_of(12.6),
            "kind": "setup",
            "format": "COMMON_BELIEF",
            "kicker": "CHAMOLI / 2 SEP 1942",
            "headline": "5,029 मीटर ऊपर",
            "detail": "पहली आधिकारिक रिपोर्ट: H. K. Madhwal · सैकड़ों कंकाल, झील ~40 m चौड़ी",
            "stat": "5,029 m",
            "stat_label": "≈16,500 FT · UTTARAKHAND",
            "source_ids": ["harney2019", "uttarakhand_master_plan", "ignca_negi"],
            "accent": "neutral",
            "cue_frame": frame_of(7.4),
            "visual": "uttarakhand_locator.svg",
            "credit": credit_for["uttarakhand_locator.svg"],
            "secondary_visual": "roopkund_trishul_2013.jpg",
            "secondary_credit": credit_for["roopkund_trishul_2013.jpg"],
        },
        {
            "id": "folklore_disputed",
            "from": frame_of(12.6),
            "to": p1,
            "kind": "folklore",
            "format": "COMMON_BELIEF",
            "kicker": "POPULAR CLAIM / DISPUTED",
            "headline": "राजा की सेना?\nजापानी सैनिक?",
            "detail": "ओलावृष्टि वाली कहानी सिर्फ़ पुरानी रिपोर्ट का एक अनुमान है — डीएनए से मेल नहीं खाती",
            "stat": "DISPUTED",
            "stat_label": "ONE KING'S ARMY / JAPANESE SOLDIERS",
            "source_ids": ["harney2019", "ignca_negi", "bbc2021", "ndtv2026"],
            "accent": "crimson",
            "cue_frame": frame_of(13.15),
            "visual": "roopkund_skeletons_2014.jpg",
            "credit": credit_for["roopkund_skeletons_2014.jpg"],
            "disputed_label": "DISPUTED / HYPOTHESIS",
        },
        {
            "id": "contradiction",
            "from": p1,
            "to": p2,
            "kind": "contradiction",
            "format": "CONTRADICT",
            "kicker": "NATURE / HARNEY ET AL. 2019",
            "headline": "2019 में\nउल्टा निकला",
            "detail": "ये एक साथ नहीं मरे — और जिनके कंकाल हैं, वे भी एक जगह के नहीं थे",
            "stat": "NOT ONE EVENT",
            "stat_label": "38 GENOMES · 3 ANCESTRY GROUPS",
            "source_ids": ["harney2019"],
            "accent": "emerald",
            "cue_frame": p1,
            "visual": "nature_fig2_genetics.png",
            "credit": credit_for["nature_fig2_genetics.png"],
        },
        {
            "id": "dna_count",
            "from": p2,
            "to": count_b + 12,
            "kind": "counter",
            "format": "CONTRADICT",
            "kicker": "38 GENOMES / 2019 STUDY",
            "headline": "कहाँ से आए थे?",
            "detail": "अड़तीस सैंपल में तीन अलग पृष्ठभूमि",
            "stat": "23 / 14 / 1",
            "stat_label": "SOUTH ASIAN / E. MEDITERRANEAN / SE ASIAN",
            "source_ids": ["harney2019"],
            "accent": "emerald",
            "cue_frame": p2,
            "visual": "crete_locator.svg",
            "credit": credit_for["crete_locator.svg"],
            "secondary_visual": "nature_fig2_genetics.png",
            "secondary_credit": credit_for["nature_fig2_genetics.png"],
            "counter_beats": [
                {"at": south_a, "value": 23, "label": "SOUTH ASIAN"},
                {"at": med_a, "value": 14, "label": "E. MEDITERRANEAN"},
                {"at": sea_a, "value": 1, "label": "SE ASIAN"},
            ],
        },
        {
            "id": "timeline_split",
            "from": count_b + 12,
            "to": diet_a,
            "kind": "timeline",
            "format": "STAY",
            "kicker": "RADIOCARBON / 95% CIs",
            "headline": "1,000 साल का फ़र्क़",
            "detail": "Roopkund_A ≈800 CE (I6943: 675–769 · I6941: 894–985 CE) · Roopkund_B ≈1800 CE",
            "stat": "~800 CE  ≠  ~1800 CE",
            "stat_label": "TWO SEPARATE PERIODS · NON-OVERLAPPING CIs",
            "source_ids": ["harney2019"],
            "accent": "emerald",
            "cue_frame": p3,
            "visual": "nature_fig3_radiocarbon_isotopes.png",
            "credit": credit_for["nature_fig3_radiocarbon_isotopes.png"],
            "markers": [
                {"frame": early_a, "label": "≈800 CE · Roopkund_A"},
                {"frame": late_a, "label": "≈1800 CE · Roopkund_B"},
            ],
        },
        {
            "id": "diet_and_verdict",
            "from": diet_a,
            "to": cta_a,
            "kind": "verdict",
            "format": "WHY",
            "kicker": "ISOTOPES δ13C / δ15N + DNA",
            "headline": "न ज़्यादातर ग्रीक,\nन एक हादसा",
            "detail": "खाना भी अलग था · 23/38 साउथ एशियन · Crete से सिर्फ़ आनुवंशिक समीपता, राष्ट्रीयता नहीं",
            "stat": "VERDICT: 2+ PERIODS",
            "stat_label": "MITOCHONDRIAL DNA · HARNEY ET AL. 2019",
            "source_ids": ["harney2019"],
            "accent": "emerald",
            "cue_frame": p4,
            "visual": "roopkund_mystery_lake_2016.jpg",
            "credit": credit_for["roopkund_mystery_lake_2016.jpg"],
        },
        {
            "id": "outro",
            "from": cta_a,
            "to": frames,
            "kind": "outro",
            "format": "WHY",
            "kicker": "SOURCE / HARNEY ET AL., NATURE COMMUNICATIONS 2019",
            "headline": "असली सच,\nएक मिनट में",
            "detail": "क्या ये तीर्थयात्री थे या व्यापारी? अभी कोई पक्का जवाब नहीं — यही सबसे बड़ा सवाल है",
            "stat": "SAVE · SHARE · FOLLOW",
            "stat_label": "",
            "source_ids": ["harney2019"],
            "accent": "emerald",
            "cue_frame": cta_a,
            "visual": "roopkund_lake_2014.jpg",
            "credit": credit_for["roopkund_lake_2014.jpg"],
        },
    ]

    cursor = 0
    for b in beats:
        assert b["from"] == cursor, (b["id"], b["from"], cursor)
        assert b["to"] > b["from"], b["id"]
        cursor = b["to"]
    assert cursor == frames, (cursor, frames)

    captions = []
    groupsize = 5
    for i in range(0, len(words), groupsize):
        grp = words[i : i + groupsize]
        s = 0 if i == 0 else captions[-1]["end"]
        e = frame_of(grp[-1]["end"]) + 2
        text = " ".join(w["word"] for w in grp)
        assert len(text) <= 62, (i, text)
        is_last = i + groupsize >= len(words)
        end = frames if is_last else min(frames - 1, max(s + 8, e))
        captions.append({"start": s, "end": end, "text": text})
    for i, c in enumerate(captions):
        assert c["end"] > c["start"]
        if i:
            assert c["start"] == captions[i - 1]["end"]

    audio_cues = [
        {"type": "sub_hit", "frame": 0, "gain": 0.58},
        {"type": "paper", "frame": frame_of(7.4), "gain": 0.45},
        {"type": "sub_hit", "frame": p1, "gain": 0.72},
        {"type": "whoosh", "frame": p2, "gain": 0.48},
        {"type": "riser", "frame": max(0, count_a - 14), "gain": 0.36},
        {"type": "tick", "frame": south_a, "gain": 0.45},
        {"type": "tick", "frame": med_a, "gain": 0.45},
        {"type": "tick", "frame": sea_a, "gain": 0.45},
        {"type": "whoosh", "frame": p3, "gain": 0.42},
        {"type": "tick", "frame": early_a, "gain": 0.40},
        {"type": "tick", "frame": late_a, "gain": 0.40},
        {"type": "stamp", "frame": p4, "gain": 0.60},
        {"type": "chime", "frame": cta_a, "gain": 0.42},
    ]
    for c in audio_cues:
        assert 0 <= c["frame"] < frames, c

    return {
        "project_id": "roopkund",
        "composition_id": "RoopkundVertical",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "duration_frames": frames,
        "mood_flip_frame": p1,
        "safe": {
            "x": 60,
            "width": 840,
            "watermark_y": 266,
            "label_y": 322,
            "stage_y": 392,
            "rail_y": 1398,
            "caption_y": 1478,
            "credit_y": 1524,
        },
        "pivots": info["pivots"],
        "beats": beats,
        "captions": captions,
        "audio_cues": audio_cues,
        "rights": [
            {
                "file": r["file"],
                "license": r["license"],
                "credit": r["credit"],
                "source_url": r["source_url"],
            }
            for r in RIGHTS
        ],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write-scene-script", action="store_true")
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)

    raw = ROOT / "public" / "documentary" / "roopkund" / "_vo_44k.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(VO_SRC), "-ar", str(SR), "-ac", "1", str(raw)])
    samples = read_wav_mono(raw)
    raw.unlink(missing_ok=True)
    silences = detect_silences(VO_SRC)
    # silencedetect times from VO_SRC are in seconds, independent of sample rate
    paced, transform, duration = paced_voice(samples, silences)
    words = align_words(transform)

    pivots = [
        {"id": "contradiction", "phrase": "पर दो हज़ार उन्नीस की नेचर स्टडी में उल्टा निकला।"},
        {"id": "origin", "phrase": "और रुको, ये आए कहाँ से थे?"},
        {"id": "timeline", "phrase": "वक़्त भी अलग — करीब आठ सौ और अठारह सौ ईस्वी, यानी हज़ार साल का फ़र्क़।"},
        {"id": "verdict", "phrase": "तो न ज़्यादातर ग्रीक थे, न कोई एक हादसा — ये अलग-अलग सदियों के लोग थे।"},
    ]
    pivot_info = []
    for p in pivots:
        a, b = phrase_span(words, p["phrase"])
        pivot_info.append({"id": p["id"], "start": round(a, 3), "end": round(b, 3), "phrase": p["phrase"]})

    N = len(paced)
    bed = make_bgm(N, pivot_info, duration)
    info = {
        "mode": "full_master",
        "duration_seconds": round(duration, 3),
        "duration_frames": int(math.ceil(duration * FPS)),
        "fps": FPS,
        "sample_rate": SR,
        "track": "track.mp3",
        "bgm_source": "procedural",
        "opening_breath_sec": OPENING_BREATH,
        "resolve_tail_sec": RESOLVE_TAIL,
        "silence_overrides": SILENCE_OVERRIDES,
        "pivots": pivot_info,
        "words": words,
    }
    scene_script = build_scene_script(info)
    for cue in scene_script["audio_cues"]:
        kind = cue["type"]
        sfx = make_sfx(kind)
        if sfx:
            punch = 1.06 if kind in ("stamp", "sub_hit") else 1.0
            mix_at(bed, sfx, cue["frame"] / FPS, cue["gain"] * punch)

    vo_wav = OUT / "_vo.wav"
    bed_wav = OUT / "_bed.wav"
    ducked_wav = OUT / "_ducked.wav"
    mix_wav = OUT / "_mix.wav"
    write_wav(vo_wav, paced)
    write_wav(bed_wav, bed)
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(bed_wav), "-i", str(vo_wav),
        "-filter_complex",
        "[0:a]highpass=f=35,equalizer=f=2500:t=q:w=1:g=-3.2[eq];"
        "[eq][1:a]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=240:makeup=1[duck];"
        f"[duck]apad=whole_dur={duration:.3f},atrim=duration={duration:.3f}[out]",
        "-map", "[out]", "-ar", "48000", "-ac", "2", str(ducked_wav),
    ])
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(ducked_wav), "-i", str(vo_wav),
        "-filter_complex", "[0:a][1:a]amix=inputs=2:duration=first:normalize=0[mix]",
        "-map", "[mix]", "-ar", "48000", "-ac", "2", str(mix_wav),
    ])
    measured = loudness_pass(mix_wav)
    if measured:
        filt = (
            "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:"
            f"measured_I={measured['input_i']}:measured_TP={measured['input_tp']}:"
            f"measured_LRA={measured['input_lra']}:measured_thresh={measured['input_thresh']}:"
            f"offset={measured['target_offset']}"
        )
    else:
        filt = "loudnorm=I=-14:TP=-1.5:LRA=11"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(mix_wav), "-af", filt, "-ar", "48000", "-ac", "2", str(TRACK)])
    info["loudnorm_first_pass"] = measured
    for tmp in (vo_wav, bed_wav, ducked_wav, mix_wav):
        tmp.unlink(missing_ok=True)

    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(TRACK)]).stdout)
    audio = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    info["codec"] = audio["codec_name"]
    info["channels"] = audio.get("channels")
    info["sample_rate_out"] = audio.get("sample_rate")
    info["probe_duration"] = probe["format"].get("duration")
    info["bytes"] = TRACK.stat().st_size
    info["loudnorm_final"] = loudness_pass(TRACK)
    CHECK.write_text(json.dumps(info, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if args.write_scene_script:
        (PROJECT / "scene-script.json").write_text(json.dumps(scene_script, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"wrote {PROJECT.relative_to(ROOT)}/scene-script.json ({scene_script['duration_frames']} frames, {len(scene_script['beats'])} beats)")
    print(f"wrote {TRACK.relative_to(ROOT)} ({duration:.2f}s / {info['duration_frames']} frames, {info['bytes']} bytes)")
    for p in pivot_info:
        print(f"pivot {p['id']:14s} {p['start']:6.2f}s -> frame {round(p['start'] * FPS):4d}")


if __name__ == "__main__":
    main()
