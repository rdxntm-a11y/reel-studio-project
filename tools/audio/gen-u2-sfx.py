#!/usr/bin/env python3
import math, struct, wave, subprocess, os
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parents[2] / "public/documentary/u2-powers/sfx"
OUT.mkdir(parents=True, exist_ok=True)

def write_wav(path: Path, samples):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        # clamp
        data = bytearray()
        for s in samples:
            v = max(-1.0, min(1.0, s))
            data += struct.pack('<h', int(v * 32767))
        wf.writeframes(bytes(data))

def env_fade(n, fade_in=0.02, fade_out=0.05):
    fi = max(1, int(SR*fade_in))
    fo = max(1, int(SR*fade_out))
    e = [1.0]*n
    for i in range(min(fi,n)):
        e[i] = i/fi
    for i in range(min(fo,n)):
        j = n-1-i
        e[j] = min(e[j], i/fo)
    return e

def tone(freq, dur, amp=0.5, shape='sine'):
    n=int(SR*dur)
    out=[]
    for i in range(n):
        t=i/SR
        if shape=='sine':
            v=math.sin(2*math.pi*freq*t)
        elif shape=='square':
            v=1.0 if math.sin(2*math.pi*freq*t)>=0 else -1.0
        elif shape=='saw':
            v=2.0*((freq*t)%1.0)-1.0
        else:
            v=math.sin(2*math.pi*freq*t)
        out.append(v*amp)
    return out

def noise(dur, amp=0.2, seed=1):
    # simple deterministic LCG noise
    n=int(SR*dur)
    x=seed & 0xFFFFFFFF
    out=[]
    for _ in range(n):
        x=(1103515245*x+12345) & 0x7fffffff
        v=(x/0x3fffffff)-1.0
        out.append(v*amp)
    return out

def lowpass(samples, alpha=0.05):
    out=[]
    y=0.0
    for s in samples:
        y = y + alpha*(s-y)
        out.append(y)
    return out

def highpass(samples, alpha=0.02):
    # simple: original - lowpass
    lp=lowpass(samples, alpha)
    return [s-l for s,l in zip(samples,lp)]

def mix(*lists):
    n=max((len(l) for l in lists), default=0)
    out=[0.0]*n
    for l in lists:
        for i,v in enumerate(l):
            out[i]+=v
    return out

def norm(samples, peak=0.9):
    m=max((abs(s) for s in samples), default=1.0)
    if m==0: return samples
    scale=peak/m
    return [s*scale for s in samples]

def apply_env(samples, fade_in=0.01, fade_out=0.05):
    e=env_fade(len(samples), fade_in, fade_out)
    return [s*ee for s,ee in zip(samples,e)]

def make_drone_bed():
    dur=59.0
    n=int(SR*dur)
    # base low drone
    base=[]
    for i in range(n):
        t=i/SR
        v = 0.45*math.sin(2*math.pi*55*t) + 0.20*math.sin(2*math.pi*110*t + 0.2) + 0.10*math.sin(2*math.pi*82.5*t)
        # slow pulse
        pulse = 0.85 + 0.15*math.sin(2*math.pi*0.08*t)
        base.append(v*pulse)
    nse = lowpass(noise(dur, amp=0.18, seed=42), alpha=0.01)
    nse2 = lowpass(noise(dur, amp=0.08, seed=99), alpha=0.003)
    bed = mix(base, nse, nse2)
    # gentle swell
    for i in range(n):
        t=i/SR
        swell = 0.75 + 0.25*math.sin(2*math.pi*0.03*t)
        bed[i] *= swell
    bed = apply_env(norm(bed, 0.55), fade_in=0.8, fade_out=1.2)
    return bed

def make_sub_hit():
    dur=1.2
    n=int(SR*dur)
    out=[]
    for i in range(n):
        t=i/SR
        freq = 70 * math.exp(-2.5*t) + 38
        env = math.exp(-3.2*t)
        v = math.sin(2*math.pi*freq*t) * 0.9 + math.sin(2*math.pi*freq*2*t)*0.15
        out.append(v*env)
    out = mix(out, lowpass(noise(dur, 0.2, 7), 0.01))
    # apply extra noise decay
    for i in range(n):
        t=i/SR
        out[i] *= 1.0
    return apply_env(norm(out,0.85),0.005,0.2)

def make_stamp_thud():
    dur=0.35
    n=int(SR*dur)
    out=[]
    for i in range(n):
        t=i/SR
        freq=120*math.exp(-18*t)+45
        env=math.exp(-12*t)
        click = math.exp(-120*t)*0.6
        out.append((math.sin(2*math.pi*freq*t)*0.9 + click)*env)
    out=mix(out,[s*math.exp(-20*i/SR) for i,s in enumerate(lowpass(noise(dur,0.25,3),0.08))])
    return apply_env(norm(out,0.9),0.001,0.08)

def make_whoosh_dark():
    dur=0.55
    n=int(SR*dur)
    nse = noise(dur,0.6,11)
    # band-ish by lowpass then subtract lower
    lp = lowpass(nse, 0.08)
    hp = highpass(lp, 0.01)
    out=[]
    for i in range(n):
        t=i/SR
        # swell in middle
        env = math.sin(math.pi*min(1.0,t/dur))**1.4
        out.append(hp[i]*env)
    return apply_env(norm(out,0.8),0.01,0.08)

def make_radar_ping():
    dur=0.6
    n=int(SR*dur)
    out=[]
    for i in range(n):
        t=i/SR
        env=math.exp(-5.5*t)
        v=math.sin(2*math.pi*1450*t)*0.7 + math.sin(2*math.pi*2900*t)*0.15
        out.append(v*env)
    return apply_env(norm(out,0.6),0.002,0.12)

def make_paper_flip():
    dur=0.45
    n=int(SR*dur)
    nse = highpass(noise(dur,0.5,21), 0.2)
    out=[]
    for i in range(n):
        t=i/SR
        # two little rustles
        env = 0.0
        env += math.exp(-((t-0.08)/0.04)**2)
        env += 0.7*math.exp(-((t-0.22)/0.05)**2)
        env += 0.4*math.exp(-((t-0.34)/0.03)**2)
        out.append(nse[i]*env)
    return apply_env(norm(out,0.7),0.005,0.06)

def make_camera_shutter():
    dur=0.25
    n=int(SR*dur)
    out=[0.0]*n
    # two clicks
    for start, amp, f in [(0.01,0.9,2200),(0.09,0.7,1800)]:
        for i in range(n):
            t=i/SR - start
            if t<0: continue
            env=math.exp(-80*t)
            out[i]+=amp*math.sin(2*math.pi*f*t)*env
            out[i]+=amp*0.4*math.exp(-120*t)*(1 if i%2==0 else -1)
    return apply_env(norm(out,0.75),0.001,0.04)

def make_distant_impact():
    dur=0.9
    n=int(SR*dur)
    out=[]
    for i in range(n):
        t=i/SR
        freq=60*math.exp(-4*t)+28
        env=math.exp(-3.5*t)
        out.append(math.sin(2*math.pi*freq*t)*env)
    rumble=lowpass(noise(dur,0.5,33),0.02)
    for i in range(n):
        t=i/SR
        rumble[i]*=math.exp(-4.5*t)
    out=mix(out, rumble)
    return apply_env(norm(out,0.85),0.005,0.2)

def make_tick_soft():
    dur=0.12
    n=int(SR*dur)
    out=[]
    for i in range(n):
        t=i/SR
        env=math.exp(-55*t)
        out.append((math.sin(2*math.pi*1800*t)*0.7 + math.sin(2*math.pi*900*t)*0.3)*env)
    return apply_env(norm(out,0.5),0.001,0.03)

def to_mp3(wav_path: Path, mp3_path: Path):
    cmd=["ffmpeg","-y","-v","error","-i",str(wav_path),"-codec:a","libmp3lame","-q:a","5",str(mp3_path)]
    subprocess.run(cmd, check=True)

def main():
    jobs = [
        ("sub_hit.wav", make_sub_hit),
        ("stamp_thud.wav", make_stamp_thud),
        ("whoosh_dark.wav", make_whoosh_dark),
        ("radar_ping.wav", make_radar_ping),
        ("paper_flip.wav", make_paper_flip),
        ("camera_shutter.wav", make_camera_shutter),
        ("distant_impact.wav", make_distant_impact),
        ("tick_soft.wav", make_tick_soft),
    ]
    for name, fn in jobs:
        samples = fn()
        write_wav(OUT/name, samples)
        print("wrote", name, len(samples)/SR)
    # drone as wav then mp3
    drone = make_drone_bed()
    wav = OUT/"drone_bed.wav"
    mp3 = OUT/"drone_bed.mp3"
    write_wav(wav, drone)
    to_mp3(wav, mp3)
    wav.unlink(missing_ok=True)
    print("wrote", mp3.name)

if __name__ == '__main__':
    main()
