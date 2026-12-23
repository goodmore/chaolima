#!/usr/bin/env python3
"""合成宣传片背景音乐：96 BPM，25 秒，A 小调，电子氛围 + 轻节拍"""
import os
import wave
import numpy as np

SR = 44100
DUR = 25.0
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(42)

BEAT = 0.625          # 96 BPM
BAR = BEAT * 4        # 2.5s


def add(sig, t0, gain=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 >= N:
        return
    n = min(len(sig), N - i0)
    gl = gain * np.sqrt((1 - pan) / 2) * np.sqrt(2)
    gr = gain * np.sqrt((1 + pan) / 2) * np.sqrt(2)
    L[i0:i0 + n] += sig[:n] * gl
    R[i0:i0 + n] += sig[:n] * gr


def env_ad(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(t / max(attack, 1e-4), 1.0) * np.exp(-t / decay)


def kick(f0=135, f1=44, decay=0.15, dur=0.4, click=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / decay)
    ck = rng.standard_normal(n) * np.exp(-t / 0.004) * click * 0.3
    return body + ck


def hat(decay=0.016, dur=0.06):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    hp = np.diff(noise, prepend=0)
    hp = np.diff(hp, prepend=0)
    return hp * np.exp(-t / decay) * 0.5


def clap(decay=0.07, dur=0.24):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    k = 16
    lp = np.convolve(noise, np.ones(k) / k, mode="same")
    bp = lp - np.convolve(lp, np.ones(44) / 44, mode="same")
    env = np.exp(-t / decay)
    burst = np.zeros(n)
    for off in (0.0, 0.011, 0.024):
        j = int(off * SR)
        burst[j:] += np.exp(-np.arange(n - j) / SR / 0.009) * 0.55
    return bp * (env * 0.65 + burst * 0.5) * 2.4


def bass_note(freq, dur=0.3, decay=0.15, bright=0.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    saw = 2 * ((t * freq) % 1) - 1
    sub = np.sin(2 * np.pi * freq * t)
    lp = np.convolve(saw, np.ones(26) / 26, mode="same")
    return (lp * bright + sub) * env_ad(n, 0.006, decay)


def pad_chord(freqs, dur, attack=0.8, release=1.4, level=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    outL = np.zeros(n)
    outR = np.zeros(n)
    for f in freqs:
        for k, d in enumerate((-0.005, 0.005, 0.0)):
            ff = f * (1 + d * (1 + k * 0.15))
            ph = rng.uniform(0, 2 * np.pi)
            sig = np.sin(2 * np.pi * ff * t + ph) + 0.22 * np.sin(2 * np.pi * 2 * ff * t + ph * 1.3)
            outL += sig * (0.62 + 0.38 * np.cos(k + 0.4))
            outR += sig * (0.62 + 0.38 * np.sin(k + 0.4))
    env = np.minimum(t / attack, 1.0) * np.clip((dur - t) / release, 0, 1)
    return outL * env * level, outR * env * level


def riser(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    d1 = np.diff(noise, prepend=0)
    mix = noise * (1 - t / dur) + d1 * (t / dur)
    env = (t / dur) ** 2.4
    return mix * env * 0.5


def crash(dur=1.8, decay=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    hp = np.diff(noise, prepend=0)
    return hp * np.exp(-t / decay) * 0.45


def sub_drop(dur=1.5, f0=95, f1=36, decay=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.16)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / decay)


# ---------- 编曲 ----------
A1, F1, C2, G1 = 55.0, 43.65, 65.41, 49.0
pad_sets = {
    "Am": [110.0, 220.0, 261.63, 329.63, 493.88],
    "F": [87.31, 174.61, 220.0, 261.63, 329.63],
    "C": [130.81, 261.63, 329.63, 392.0, 523.25],
    "G": [98.0, 196.0, 246.94, 293.66, 440.0],
}

# 开场（0 - 2.5s）：pad + 轻节拍
pl, pr = pad_chord(pad_sets["Am"], 3.4, attack=0.9, release=1.2, level=0.05)
add(pl, 0.0, 1.0, -0.15)
add(pr, 0.0, 1.0, 0.15)
add(kick(), 0.0, 0.55)
add(kick(), 1.25, 0.45)
for i in range(4):
    add(hat(0.012), 0.625 * i + 0.3125, 0.18, 0.25 if i % 2 else -0.25)

# 律动段 bars 1..7（2.5 - 20.0s）
roots = [A1, A1, F1, F1, C2, C2, G1]
pad_order = ["Am", "Am", "F", "F", "C", "C", "G"]
bass_pattern = [(0, 1.0), (2, 0.8), (3, 0.92), (5, 0.8), (6, 0.72)]
for bar in range(7):
    t_bar = (bar + 1) * BAR
    # kick 四拍
    for b in range(4):
        add(kick(), t_bar + b * BEAT, 0.9 if b in (0, 2) else 0.82)
    # clap 2、4 拍
    add(clap(), t_bar + BEAT, 0.5)
    add(clap(), t_bar + 3 * BEAT, 0.5)
    # hat 八分
    for i in range(8):
        add(hat(0.015 if i % 2 == 0 else 0.011), t_bar + i * BEAT / 2, 0.32 if i % 2 == 0 else 0.2, 0.3 if i % 2 else -0.3)
    # bass
    for idx, g in bass_pattern:
        add(bass_note(roots[bar]), t_bar + idx * BEAT / 2, 0.62 * g)
    # pad：每两小节换一次和弦
    if bar % 2 == 0:
        name = pad_order[bar]
        pl, pr = pad_chord(pad_sets[name], BAR * 2 + 0.6, attack=0.5, release=1.2, level=0.042)
        add(pl, t_bar, 1.0, -0.2)
        add(pr, t_bar, 1.0, 0.2)

# 蓄力（19.4 - 21.0s）+ 21.0s 落点
add(riser(1.6), 19.4, 0.55)
add(crash(), 12.5, 0.35)
add(sub_drop(), 21.0, 0.85)
add(crash(2.0, 0.55), 21.0, 0.4)
add(kick(), 21.0, 0.9)
add(kick(), 22.5, 0.7)
pl, pr = pad_chord(pad_sets["Am"], 4.2, attack=0.12, release=1.8, level=0.07)
add(pl, 21.0, 1.0, -0.2)
add(pr, 21.0, 1.0, 0.2)
for i in range(4):
    add(hat(0.012), 21.0 + i * BEAT / 2, 0.2, 0.25 if i % 2 else -0.25)

# ---------- 母带 ----------
mix = np.stack([L, R], axis=1)
mix = np.tanh(mix * 1.15) / 1.15 * 1.12
peak = np.max(np.abs(mix))
mix = mix / peak * 0.86
# 首尾淡入淡出
fade_in = int(0.04 * SR)
mix[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
fade_out = int(1.6 * SR)
mix[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None] ** 1.4

out_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "gen")
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "music.wav")
pcm = (mix * 32767).astype(np.int16)
with wave.open(out_path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("saved", out_path, "peak", round(float(peak), 3), "seconds", DUR)
