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
PROJECT = ROOT / "projects" / "rbi2000"
OUT = ROOT / "public" / "documentary" / "rbi2000" / "audio"
SCRIPT = json.loads((PROJECT / "scene-script.json").read_text(encoding="utf-8"))

SR = 44100
FPS = SCRIPT["fps"]
DURATION = SCRIPT["duration_frames"] / FPS
N = int(round(SR * DURATION))
TRACK = OUT / "track.mp3"
CHECK = OUT / "check.json"


def clamp(v, lo=-1.0, hi=1.0):
    return lo if v < lo else hi if v > hi else v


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


def section_gain(t):
    # hook 0-5, event/data 5-47, takeaway 47-65
    if t < 5.0:
        return 0.95
    if t < 47.0:
        return 1.0
    return 0.92


def make_bgm():
    bed = [0.0] * N
    for i in range(N):
        t = i / SR
        g = section_gain(t)
        if t < 5.0:
            # dark tense drone + pulsing bass + soft ticking tension
            drone = 0.30 * math.sin(2 * math.pi * 46 * t) + 0.14 * math.sin(2 * math.pi * 92 * t + 0.2)
            pulse = 0.72 + 0.28 * (0.5 + 0.5 * math.sin(2 * math.pi * 1.8 * t))
            tick = 0.03 * math.sin(2 * math.pi * 900 * t) * math.exp(-18 * ((t * 4.0) % 1.0))
            v = (drone * pulse + tick) * 1.05
        elif t < 47.0:
            # steady documentary rhythm bed with soft filtered pulse
            bar = (t * 1.9) % 1.0
            pulse = 0.78 + 0.22 * math.exp(-6 * bar)
            bass = 0.22 * math.sin(2 * math.pi * 58.27 * t) + 0.10 * math.sin(2 * math.pi * 116.54 * t)
            mid = 0.07 * math.sin(2 * math.pi * 174.61 * t) * (0.6 + 0.4 * math.sin(2 * math.pi * 0.25 * t))
            hat = 0.015 * math.sin(2 * math.pi * 4200 * t) * math.exp(-30 * ((t * 3.8) % 1.0))
            v = bass * pulse + mid + hat
        else:
            # warmer calmer sustained pad lift + clean tail fade
            pad = (
                0.18 * math.sin(2 * math.pi * 130.81 * t)
                + 0.14 * math.sin(2 * math.pi * 164.81 * t)
                + 0.10 * math.sin(2 * math.pi * 196.0 * t)
                + 0.05 * math.sin(2 * math.pi * 261.63 * t)
            )
            swell = 0.85 + 0.15 * math.sin(2 * math.pi * 0.18 * t)
            v = pad * swell
        bed[i] = v * g
    texture = lowpass(lcg_noise(N, 0.10, 2000), 0.010)
    bed = [b + t * 0.55 for b, t in zip(bed, texture)]
    # pre-reveal dips before twist (frame 390) and before final stat (frame 1260)
    for center in (390 / FPS, 1260 / FPS):
        c = int(center * SR)
        half = int(0.22 * SR)
        for i in range(max(0, c - half), min(N, c + half)):
            d = abs(i - c) / half
            bed[i] *= 0.25 + 0.75 * d
    fade = env_fade(N, fade_in=0.5, fade_out=1.4)
    return [b * f for b, f in zip(norm(bed, 0.48), fade)]


def make_sfx(kind):
    if kind == "type_tick":
        n = int(SR * 0.07)
        out = []
        for i in range(n):
            t = i / SR
            out.append((math.sin(2 * math.pi * 2600 * t) * 0.55 + math.sin(2 * math.pi * 1300 * t) * 0.25) * math.exp(-85 * t))
        return norm(out, 0.55)
    if kind == "tick":
        n = int(SR * 0.055)
        out = []
        for i in range(n):
            t = i / SR
            click = math.exp(-120 * t) * (1.0 if i % 2 == 0 else -1.0) * 0.25
            tone = (math.sin(2 * math.pi * 1800 * t) * 0.7 + math.sin(2 * math.pi * 900 * t) * 0.2) * math.exp(-70 * t)
            out.append(tone + click)
        return norm(out, 0.5)
    if kind == "stamp":
        dur = 0.36
        n = int(SR * dur)
        noise = lowpass(lcg_noise(n, 0.45, 7), 0.08)
        out = []
        for i in range(n):
            t = i / SR
            freq = 135 * math.exp(-18 * t) + 48
            body = math.sin(2 * math.pi * freq * t) * math.exp(-10.5 * t)
            crack = math.exp(-140 * t) * 0.9
            out.append(body + crack + noise[i] * math.exp(-18 * t))
        return norm(out, 0.98)
    if kind == "sub_hit":
        dur = 1.0
        n = int(SR * dur)
        out = []
        for i in range(n):
            t = i / SR
            sub = math.sin(2 * math.pi * (62 * math.exp(-2.2 * t) + 34) * t) * math.exp(-3.2 * t) * 1.12
            mid = math.sin(2 * math.pi * 160 * t) * math.exp(-8.0 * t) * 0.45
            punch = math.sin(2 * math.pi * 95 * t) * math.exp(-18.0 * t) * 0.5
            out.append(sub + mid + punch)
        noise = lowpass(lcg_noise(n, 0.22, 33), 0.03)
        out = [o + noise[i] * math.exp(-10 * i / SR) for i, o in enumerate(out)]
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
            tone = math.sin(2 * math.pi * (220 + 520 * t) * t) * 0.08
            out.append((noise[i] - lp[i]) * env + tone * env)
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
    if kind == "chime":
        dur = 0.8
        n = int(SR * dur)
        out = []
        for i in range(n):
            t = i / SR
            e = math.exp(-4.2 * t)
            out.append((math.sin(2 * math.pi * 1046.5 * t) * 0.55 + math.sin(2 * math.pi * 1567.98 * t) * 0.25 + math.sin(2 * math.pi * 2093.0 * t) * 0.12) * e)
        return norm(out, 0.7)
    if kind == "camera":
        n = int(SR * 0.24)
        out = [0.0] * n
        for start, amp, freq in [(0.01, 0.9, 2200), (0.09, 0.7, 1800)]:
            for i in range(n):
                t = i / SR - start
                if t < 0:
                    continue
                out[i] += amp * math.sin(2 * math.pi * freq * t) * math.exp(-80 * t)
                out[i] += amp * 0.3 * math.exp(-120 * t) * (1 if i % 2 == 0 else -1)
        return norm(out, 0.75)
    return []


def mix_at(bed, sfx, frame, gain):
    start = int(round(frame / FPS * SR))
    if start < 0 or start >= N:
        return
    for i, v in enumerate(sfx):
        idx = start + i
        if idx >= N:
            break
        bed[idx] += v * gain


def apply_silence_drops(bed):
    for cue in SCRIPT["audio_cues"]:
        if cue["type"] != "silence_drop":
            continue
        start = int(round(cue["frame"] / FPS * SR))
        length = int(SR * 0.45)
        for i in range(max(0, start), min(N, start + length)):
            p = (i - start) / length
            bed[i] *= 0.12 + 0.88 * (p ** 1.4)


def run(cmd):
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if p.returncode != 0:
        raise RuntimeError("ffmpeg failed: " + p.stderr[-1500:])
    return p


def loudness_first_pass(path: Path):
    p = run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
        "-f", "null", "-",
    ])
    matches = re.findall(r"\{\s*\"input_i\".*?\}", p.stderr, re.S)
    if not matches:
        return None
    return json.loads(matches[-1])


def load_bed(custom_bgm: str | None):
    if not custom_bgm:
        return make_bgm(), "procedural"
    path = Path(custom_bgm)
    if not path.exists():
        print(f"[warn] custom bgm not found: {path} (falling back to procedural)")
        return make_bgm(), "procedural_fallback"
    ext = path.suffix.lower()
    if ext == ".wav":
        samples = read_wav_mono(path)
    else:
        tmp = OUT / "_custom_bgm.wav"
        OUT.mkdir(parents=True, exist_ok=True)
        run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-ar", str(SR), "-ac", "1", str(tmp)])
        samples = read_wav_mono(tmp)
        tmp.unlink(missing_ok=True)
    if len(samples) < N:
        samples = samples + [0.0] * (N - len(samples))
    bed = norm(samples[:N], 0.42)
    fade = env_fade(N, fade_in=0.3, fade_out=1.2)
    return [b * f for b, f in zip(bed, fade)], f"custom:{path.name}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--custom-bgm", help="Optional path to a royalty-free WAV/MP3 bed; falls back to procedural BGM if missing")
    args = parser.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    bed, bgm_source = load_bed(args.custom_bgm)
    for cue in SCRIPT["audio_cues"]:
        sfx = make_sfx(cue["type"])
        if sfx:
            punch = 1.06 if cue["type"] in ("stamp", "sub_hit") else 1.0
            mix_at(bed, sfx, cue["frame"], cue.get("gain", 0.6) * punch)
    apply_silence_drops(bed)
    bed = [clamp(v * 0.94) for v in bed]

    vo_path = ROOT / "public" / "documentary" / "rbi2000" / "vo.wav"
    info = {"mode": "preview", "duration_seconds": DURATION, "sample_rate": SR, "track": "track.mp3", "bgm_source": bgm_source}

    if vo_path.exists():
        info["mode"] = "full_master"
        voice = read_wav_mono(vo_path)
        voice = voice[:N] + [0.0] * max(0, N - len(voice))
        vo_wav = OUT / "_vo.wav"
        bed_wav = OUT / "_bed.wav"
        ducked_wav = OUT / "_ducked.wav"
        mix_wav = OUT / "_mix.wav"
        write_wav(vo_wav, voice)
        write_wav(bed_wav, bed)
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(bed_wav), "-i", str(vo_wav),
            "-filter_complex",
            "[0:a]highpass=f=35,equalizer=f=2500:t=q:w=1:g=-3.2[eq];"
            "[eq][1:a]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=240:makeup=1[duck]",
            "-map", "[duck]", "-ar", "48000", "-ac", "2", str(ducked_wav),
        ])
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(ducked_wav), "-i", str(vo_wav),
            "-filter_complex", "[0:a][1:a]amix=inputs=2:duration=first:normalize=0[mix]",
            "-map", "[mix]", "-ar", "48000", "-ac", "2", str(mix_wav),
        ])
        measured = loudness_first_pass(mix_wav)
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
    else:
        preview_wav = OUT / "_preview.wav"
        write_wav(preview_wav, bed)
        measured = loudness_first_pass(preview_wav)
        filt = "loudnorm=I=-14:TP=-1.5:LRA=11"
        run(["ffmpeg", "-y", "-v", "error", "-i", str(preview_wav), "-af", filt, "-ar", "48000", "-ac", "2", str(TRACK)])
        preview_wav.unlink(missing_ok=True)
        info["loudnorm_first_pass"] = measured

    probe = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(TRACK)])
    data = json.loads(probe.stdout)
    audio = next(s for s in data["streams"] if s["codec_type"] == "audio")
    info["codec"] = audio["codec_name"]
    info["channels"] = audio.get("channels")
    info["sample_rate_out"] = audio.get("sample_rate")
    info["probe_duration"] = data["format"].get("duration")
    info["bytes"] = TRACK.stat().st_size
    info["loudnorm_final"] = loudness_first_pass(TRACK)
    CHECK.write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {TRACK.relative_to(ROOT)} ({info['mode']}, {info['bytes']} bytes, bgm={bgm_source})")


if __name__ == "__main__":
    main()
