#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy<2.3", "scipy"]
# ///
"""The gongs and the machine. All is made here, no sample is read.
Gongs: even words are the D major pentatonic, so that the last round climbs. ONE, THREE and FIVE do not fit, on purpose."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; OUT = Path(__file__).parent / "assets/sfx"; OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(94)
def band(x, lo, hi, n=2):
    return sosfilt(butter(n, [lo, hi], "band", fs=SR, output="sos"), x)
def low(x, f, n=2): return sosfilt(butter(n, f, "low", fs=SR, output="sos"), x)
def high(x, f, n=2): return sosfilt(butter(n, f, "high", fs=SR, output="sos"), x)
def T(s): return np.arange(int(SR * s)) / SR
def save(name, x, peak=0.8):
    x = x - x.mean(); n = min(len(x) // 8, 1200); x[-n:] *= np.linspace(1, 0, n)
    wavfile.write(OUT / f"{name}.wav", SR, (x / np.abs(x).max() * peak * 32767).astype(np.int16))
def noise(s): return rng.standard_normal(int(SR * s))
NOTE = {"one": 58.27, "two": 146.83, "three": 155.56, "four": 164.81, "five": 174.61, "six": 185.0, "seven": 207.65, "eight": 220.0, "nine": 233.08, "ten": 246.94, "eleven": 277.18, "twelve": 293.66}
def gong(f, s, life, bright=1.0, choke=None):
    t = T(s); x = np.zeros_like(t); big = min(1.0, 110 / f)
    parts = [(1, 1.0, 1.0), (1.0035, 0.55, 1.0), (2.0, 0.62, 0.72), (2.012, 0.3, 0.7), (2.97, 0.26, 0.5), (3.52, 0.2, 0.42), (4.16, 0.24, 0.4), (5.43, 0.17, 0.3), (6.79, 0.13, 0.24), (8.21, 0.1, 0.2), (9.9, 0.07, 0.16), (12.3, 0.05, 0.12)]
    if f < 100: parts = [(1, 0.8, 1), (1.005, .5, 1), (1.48, .5, .9), (2.0, .7, .9), (2.43, .5, .8), (2.98, .55, .75), (3.61, .45, .7), (4.3, .42, .6), (5.12, .36, .55), (6.4, .3, .5), (7.7, .26, .42), (9.3, .22, .36), (11.6, .18, .3), (14.9, .14, .25), (19.0, .1, .2)]
    for r, a, d in parts:
        rise = 1 - np.exp(-t / (0.004 + 0.03 * max(0, r - 2) / 4))      # the high ones bloom
        glide = 1 + 0.006 * np.exp(-t * 14)
        x += a * (bright if r > 2.5 else 1) * rise * np.exp(-t / (life * d)) * np.sin(2 * np.pi * np.cumsum(f * r * glide) / SR + rng.uniform(0, 6.3))
    thump = low(noise(s), 180 + f) * np.exp(-t * 38) * 5
    wash = band(noise(s), min(2500, 8 * f), min(9000, 40 * f)) * (1 - np.exp(-t * 18)) * np.exp(-t / (life * 0.32)) * 0.22 * bright
    x = x + thump * (0.5 + big) + wash
    if choke: x *= np.where(t < choke, 1, np.exp(-(t - choke) * 26))
    return x * (1 - np.exp(-t * 900))
for w, f in NOTE.items():
    if w in ("seven", "nine", "eleven"): continue
    save(f"round-{w}", gong(f, 1.3, 0.42, 0.8, 0.75), 0.62)
    if w in ("two", "four", "six", "eight", "ten", "twelve"): save(f"peal-{w}", gong(f, 6.5, 2.4, 1.05), 0.86)
save("gong-one", gong(NOTE["one"], 6, 1.9, 1.1), 0.9)
save("gong-far", low(gong(NOTE["one"], 4, 1.3, 0.5), 900), 0.4)
save("gong-dull", gong(NOTE["one"], 1.2, 0.5, 0.5, 0.18), 0.7)
save("gong-four", gong(NOTE["four"] / 2 * 1.0, 5, 1.7, 1.25), 0.9)
save("last-four", low(gong(NOTE["four"], 7, 2.6, 0.7), 3500), 0.6)
def ticks(s, rate, f0, f1, env, size=0.006):
    t = T(s); x = np.zeros_like(t)
    for at in np.sort(rng.uniform(0, s, int(rate * s))):
        i = int(at * SR); n = min(len(t) - i, int(SR * size * 5))
        if n < 10: continue
        u = np.arange(n) / SR; x[i:i + n] += env(at) * rng.uniform(.3, 1) * np.exp(-u / size) * np.sin(2 * np.pi * rng.uniform(f0, f1) * u)
    return x
# The crack of a lake, and 123 million beads that go one notch.
def crack(s, k):
    t = T(s); snap = high(noise(s), 900) * np.exp(-t * 34) * 1.6 + band(noise(s), 200, 900) * np.exp(-t * 11) * 2.2 + low(noise(s), 120) * np.exp(-t * 6) * 6
    chirp = np.zeros_like(t)
    for d, a in ((0.0, 1.0), (0.05, .7), (0.13, .5)):          # ice: the high tones come first
        u = np.clip(t - d, 0, None); chirp += a * (u > 0) * np.exp(-u * 4.5) * np.sin(2 * np.pi * np.cumsum(180 + 3800 * np.exp(-u * 13)) / SR) * (1 - np.exp(-u * 400))
    front = ticks(s, 700 * k, 2500, 7500, lambda a: np.exp(-a * 1.5) * (1 - np.exp(-a * 30)), 0.004)
    return snap + chirp * 0.8 + front * 0.5
save("crack", np.tanh(crack(3.0, 1) * 0.9 / 3) , 0.99); save("crack-six", np.tanh(crack(2.6, 1) * 0.8 / 3), 0.95); u = T(2.8); save("front", ticks(2.8, 420, 2500, 8000, lambda a: np.sin(np.pi * min(1, a / 2.6)) ** .7, 0.005), 0.4); save("crack-small", crack(1.4, 0.6), 0.7); save("tick", crack(0.5, 0.4), 0.4)
save("rods", ticks(2.2, 130, 500, 2600, lambda a: np.exp(-a * 1.6)), 0.4)
t = T(5); hum = sum(a * np.sin(2 * np.pi * f * t * (1 + 0.0006 * np.sin(t * 9 + f))) for f, a in ((73.4, 1), (146.8, .7), (147.6, .5), (220.2, .35), (293.7, .22), (440.5, .1)))
save("hum", (hum * (1 - np.exp(-t * 1.6)) + band(noise(5), 300, 1400) * 0.25 * (0.6 + 0.4 * np.sin(t * 37))) * np.minimum(1, (5 - t) / 2.2), 0.4)
save("strain", (hum * (1 + .5 * np.sin(t * 5)) * np.exp(-((t - 1.2) / 1.1) ** 2))[: SR * 4], 0.45)
def creak(s, f, k=30):
    u = T(s); rate = k * (1 + .5 * np.sin(u * 2.4)) ; ph = np.cumsum(rate) / SR; pulse = np.exp(-(ph % 1) * 14)
    return (band(noise(s), f, f * 2.2) * pulse + .6 * np.sin(2 * np.pi * np.cumsum(f * (1 + .12 * np.sin(u * 3))) / SR) * pulse) * np.sin(np.pi * np.clip(u / s, 0, 1)) ** .6
save("heave", creak(1.2, 260, 42) + low(noise(1.2), 300) * np.exp(-T(1.2) * 5) * 2, 0.5)
save("rope", creak(0.7, 420, 60), 0.3); save("lever", creak(1.8, 130, 24), 0.6); save("lifts", creak(1.5, 700, 50) + ticks(1.5, 20, 2000, 4200, lambda a: 1), 0.4)
u = T(1.2); save("slides", band(noise(1.2), 1800, 5200) * np.sin(np.pi * u / 1.2) ** 1.5 * (.7 + .3 * np.sin(u * 180)) + .5 * np.sin(2 * np.pi * 2310 * u) * np.exp(-((u - 1.0) / .05) ** 2), 0.34)
save("lean", creak(0.8, 900, 34) * .5 + ticks(0.8, 12, 1800, 3000, lambda a: 1), 0.3)
for n_, d_ in ((0, 293.7), (1, 370), (2, 440)):
    pass
u = T(1.4); save("adds-one", np.exp(-u * 3.2) * (np.sin(2 * np.pi * 440 * u) + .4 * np.sin(2 * np.pi * 880 * u)) * (1 - np.exp(-u * 300)), 0.3)
save("adds-unused", sum(np.where(T(2.5) > d, np.exp(-np.clip(T(2.5) - d, 0, None) * 2.2) * (np.sin(2 * np.pi * f * T(2.5)) + .4 * np.sin(4 * np.pi * f * T(2.5))), 0) for d, f in ((0, 293.7), (.5, 370), (1.0, 440))), 0.34)
save("frost", ticks(1.4, 90, 4000, 9500, lambda a: np.exp(-a * 3), 0.002), 0.4)
u = T(0.6); save("nail", sum(a * np.exp(-u * d) * np.sin(2 * np.pi * f * u) for f, a, d in ((1130, 1, 22), (2740, .8, 28), (4310, .6, 34), (6120, .4, 44))) + high(noise(.6), 1500) * np.exp(-u * 90) + low(noise(.6), 200) * np.exp(-u * 40) * 4, 0.75)
u = T(3); save("run", (band(noise(3), 90, 700) * 1.5 + np.sin(2 * np.pi * np.cumsum(170 - 38 * u) / SR) * .8) * np.minimum(1, u * 4) * np.where(u < 2.0, 1, np.exp(-(u - 2.0) * 9)), 0.55)
u = T(5); save("days", low(band(noise(5), 150, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(1.2 + 1.3 * u) / SR)), 2500) * np.sin(np.pi * u / 5), 0.26)
u = T(2.6); save("shimmer", ticks(2.6, 240, 3000, 9000, lambda a: np.sin(np.pi * a / 2.6), 0.012), 0.26)
save("hush", band(noise(2), 200, 2200) * np.exp(-((T(2) - .9) / .5) ** 2), 0.24)
save("still", np.sin(2 * np.pi * 1174.7 * T(2)) * np.exp(-T(2) * 2.5) * (1 - np.exp(-T(2) * 200)), 0.12)
print(len(list(OUT.glob("*.wav"))), "sounds")
