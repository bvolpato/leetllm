#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy<2.3", "scipy"]
# ///
"""The sounds of the theater. All is made here. The copies of the voice are files of data/voice/; three of them are cut here."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; OUT = Path(__file__).parent / "assets/sfx"; OUT.mkdir(parents=True, exist_ok=True); rng = np.random.default_rng(16)
def band(x, lo, hi, n=2): return sosfilt(butter(n, [lo, hi], "band", fs=SR, output="sos"), x)
def low(x, f, n=2): return sosfilt(butter(n, f, "low", fs=SR, output="sos"), x)
def high(x, f, n=2): return sosfilt(butter(n, f, "high", fs=SR, output="sos"), x)
T = lambda s: np.arange(int(SR * s)) / SR
noise = lambda s: rng.standard_normal(int(SR * s))
def save(name, x, peak=0.6):
    x = x - x.mean(); n = min(len(x) // 6, 4000); x[-n:] *= np.linspace(1, 0, n); wavfile.write(OUT / f"{name}.wav", SR, (x / np.abs(x).max() * peak * 32767).astype(np.int16))
def put(x, y, at, g=1.0):
    i = int(at * SR); n = min(len(y), len(x) - i)
    if n > 0: x[i:i + n] += g * y[:n]
def modes(s, fs, ds, gs): t = T(s); return sum(g * np.exp(-t * d) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.3)) for f, d, g in zip(fs, ds, gs))
def ivory(f=1.0): return modes(0.09, [1900 * f, 3150 * f, 4700 * f, 7300 * f], [90, 120, 150, 210], [1, .7, .5, .3]) + high(noise(0.09), 2500) * np.exp(-T(0.09) * 260) * .8
def steel(s=0.8, f=1.0, d=1.0): return modes(s, [412 * f, 1013 * f, 1960 * f, 2874 * f, 4210 * f, 5930 * f], [9 * d, 10 * d, 13 * d, 16 * d, 22 * d, 30 * d], [.8, 1, .7, .6, .35, .25]) + high(noise(s), 1200) * np.exp(-T(s) * 110) * .7
def thump(s=0.5, f=70): t = T(s); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 40))) / SR) * np.exp(-t * 14) + low(noise(s), 240) * np.exp(-t * 30) * 2
def enamel(s=0.5): f = rng.uniform(.9, 1.12); return modes(s, [780 * f, 1490 * f, 2210 * f, 3370 * f, 5100 * f], [26, 24, 30, 38, 50], [1, .8, .6, .4, .2]) + noise(s) * np.exp(-T(s) * 160)
def press(n, size, spread):
    x = np.zeros(int(SR * 1.2)); put(x, thump(0.5, 62), 0.0, 1.0 * size); put(x, steel(1.0, 0.8 / size ** .3, 1.6), 0.0, 0.55)
    for _ in range(n): put(x, ivory(rng.uniform(.8, 1.25)), abs(rng.normal(0.02, spread)), rng.uniform(.1, .4))
    return x
save("tick", ivory(), 0.5); save("press", press(32, 1.0, 0.03), 0.85); save("press-big", press(120, 1.5, 0.06), 0.9)
x = np.zeros(int(SR * 2.2))
for k in range(5): put(x, press(32, 0.8, 0.03), 0.17 * k, 0.8 + 0.05 * k)
save("hail", x, 0.85)
x = np.zeros(int(SR * 5.0))     # one after the other, and then faster and faster
for k in range(96):
    u = 4.1 * (k / 95) ** (1 / 2.2); put(x, ivory(rng.uniform(.85, 1.2)), u, 0.55); put(x, steel(0.3, 1.2, 4), u, 0.12)
save("faster", x, 0.45)
t = T(1.2); save("slide", band(noise(1.2), 900, 4200) * np.sin(np.pi * np.clip(t / 1.0, 0, 1)) ** .8 * (.7 + .3 * np.sin(t * 95)) + np.pad(ivory(), (int(SR * .98), 10 ** 5))[:len(t)] * .9, 0.3)
save("steel", steel(1.4, 0.7, 0.8), 0.28)
t = T(1.5); air = np.exp(-((t - .28) / .16) ** 2) + .7 * np.exp(-((t - .62) / .2) ** 2); x = band(noise(1.5), 300, 3800) * air; put(x, low(noise(.4), 900) * np.exp(-T(.4) * 22) * 2.4, 0.02, 1); put(x, low(noise(.6), 500) * np.exp(-T(.6) * 9), 1.0, .8); save("linen", x, 0.6)
x = np.zeros(int(SR * 2.0))
for k in range(6): put(x, enamel(0.6), 0.10 + 0.155 * k, rng.uniform(.7, 1)); put(x, enamel(.2), 0.13 + .155 * k, .3)
save("trays", x, 0.5)
def chalk(s, n):
    t = T(s); x = np.zeros_like(t)
    for k in range(n):
        a = s * (k + .1) / n; d = s / n * .72; m = (t > a) & (t < a + d); e = np.sin(np.pi * np.clip((t - a) / d, 0, 1)) ** .5 * m; x += band(noise(s), 1400, 6500) * e * (.6 + .4 * np.sin(2 * np.pi * 61 * t)) * rng.uniform(.6, 1); put(x, ivory(.5), a, .35)
    return x
save("chalk", chalk(1.0, 12), 0.34); save("chalk-short", chalk(0.5, 4), 0.34)
def silk(f): t = T(0.3); return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * (1 - np.exp(-t * 60)))) / SR) * np.exp(-t * 26) * .7 + band(noise(.3), 2500, 8000) * np.exp(-t * 60)
save("silk", silk(620), 0.3); x = np.zeros(int(SR * 2.0))
for a in np.sort(rng.beta(1.5, 2.2, 260)) * 1.7: put(x, silk(rng.uniform(420, 1500)), a, rng.uniform(.08, .3))
save("silk-many", x, 0.34)
s = 6.2; t = T(s); rate = 6.0 + 1.2 * t; ring = modes(s, [2850, 5230, 7900], [.28, .4, .6], [1, .6, .35]); save("coin-spin", (ring * .25 + high(noise(s), 5000) * .06) * (.55 + .45 * np.cos(2 * np.pi * np.cumsum(rate) / SR)) * np.minimum(1, t * 8), 0.2)
x = np.zeros(int(SR * 1.4)); a = 0.0
for k in range(16): put(x, modes(0.35, [2850, 5230, 7900], [22, 26, 34], [1, .6, .4]) + noise(.35) * np.exp(-T(.35) * 240), a, .9 * .86 ** k); a += 0.11 * .84 ** k
save("coin-lands", x, 0.5)
s = 1.45; t = T(s); x = np.zeros_like(t)
for a in np.sort(1 - (1 - rng.random(700)) ** 1.0) * 1.15: put(x, ivory(rng.uniform(.5, 1.1)), a, rng.uniform(.03, .10) * (1 + 7 * (a / 1.15) ** 3))
save("run", x + band(noise(s), 120, 900) * (t / 1.15).clip(0, 1) ** 3 * np.where(t < 1.15, 1, np.exp(-(t - 1.15) * 30)) * .6, 0.62)
x = np.zeros(int(SR * 1.2)); put(x, thump(.6, 52), 0, 1.0)
for _ in range(24): put(x, steel(.5, rng.uniform(1.2, 2.2), 3), abs(rng.normal(.012, .02)), .16)
save("slam", x, 0.75); x = np.zeros(int(SR * 1.6)); put(x, thump(.9, 44), 0, 1.0); put(x, steel(1.2, .6, 3), 0, .3); save("stop", x, 0.7)
# The lamp: a knife switch, its spring, and a large room.
x = np.zeros(int(SR * 3.0)); put(x, steel(.5, 1.5, 3), 0, 1.1); put(x, thump(.9, 48), 0.004, 2.0); put(x, steel(1.6, .5, .9), 0.03, 1.5); put(x, steel(1.2, .83, 1.2), 0.055, .9); put(x, high(noise(.2), 800) * np.exp(-T(.2) * 60), 0, 1.8)
put(x, band(noise(2.8) * np.exp(-T(2.8) * 11), 180, 3200), 0.02, 1.15); put(x, modes(2.4, [196, 294, 441, 588, 882], [5, 5.5, 6, 7, 8], [.5, .4, .3, .22, .14]), 0.01, .8); put(x, band(noise(2.8) * np.exp(-T(2.8) * 2.4), 120, 2600), 0.03, .05); save("lamp", np.tanh(x * .5), 0.97)
t = T(5.0); hum = sum(g * np.sin(2 * np.pi * f * t + f) for f, g in ((120, 1), (240, .5), (360, .22), (600, .1), (840, .06))); save("room", (hum * (1 + .04 * np.sin(t * 3)) + band(noise(5.0), 3000, 9000) * .05) * np.minimum(1, t * 3), 0.16)
t = T(.4); save("drip", np.sin(2 * np.pi * np.cumsum(900 + 1500 * (1 - np.exp(-t * 26))) / SR) * np.exp(-t * 30) * (1 - np.exp(-t * 500)), 0.22)
t = T(6.0); save("water", (band(noise(6.0), 500, 7000) * (.8 + .2 * low(noise(6.0), 8) * 12)) * np.minimum(1, t * 12), 0.16)
x = np.zeros(int(SR * 2.0))
for k in range(14): put(x, modes(.25, [4200 * rng.uniform(.9, 1.2), 6900, 8800], [40, 55, 70], [1, .6, .4]), rng.uniform(0, 1.2) ** 1.3, rng.uniform(.2, .9))
put(x, modes(.7, [2300, 3920], [9, 13], [.8, .5]), .25, .5); save("chain", x, 0.2)
t = T(2.0); save("lean", band(noise(2.0), 250, 2600) * (np.exp(-((t - .5) / .28) ** 2) + .6 * np.exp(-((t - 1.2) / .3) ** 2)), 0.16); save("hush", band(noise(2.0), 200, 2200) * np.exp(-((t - .9) / .5) ** 2), 0.16)
t = T(2.6); save("fall", band(noise(2.6), 200, 5200) * (np.clip(t / 1.9, 0, 1) ** 2 * np.where(t < 1.95, 1, np.exp(-(t - 1.95) * 22))) * (.7 + .3 * low(noise(2.6), 18) * 8), 0.5)
t = T(3.0); save("bell", sum(g * np.exp(-t * d) * np.sin(2 * np.pi * f * t) for f, d, g in ((880, 1.6, 1), (1760.8, 2.4, .5), (2650, 4, .22), (4400, 7, .1))) * (1 - np.exp(-t * 300)), 0.22)
# Beds: a clock on the wall, leaves, cicadas.
x = np.zeros(int(SR * 8.0))
for k in range(8): put(x, modes(.12, [1250, 2480, 3900], [70, 90, 120], [1, .7, .4]) + noise(.12) * np.exp(-T(.12) * 300), k + .02, .8 if k % 2 else 1.0)
save("clock", low(x, 4200), 0.2)
def leaves(s): t = T(s); g = np.clip(.5 + low(noise(s), .7) * 60, .1, 1.4); x = np.zeros_like(t); n = band(noise(s), 1800, 9000) * g; f = np.clip(low(noise(s), 24) * 14, -1, 1); return n * (.55 + .45 * f) + band(noise(s), 200, 800) * g * .3
save("leaves", leaves(40.0), 0.3)
t = T(9.0); am = (.5 + .5 * np.sin(2 * np.pi * 47 * t)) * (.6 + .4 * np.sin(2 * np.pi * .4 * t)); save("cicadas", (band(noise(9.0), 4300, 5600, 3) * am + .5 * band(noise(9.0), 5900, 7000, 3) * (.5 + .5 * np.sin(2 * np.pi * 31 * t + 1))) * np.minimum(1, t * 2.5) * np.minimum(1, (9 - t) / 2), 0.2)
# Air with no gusts: the same under both voices.
save("air", band(noise(10.0), 900, 6500) * .6 + band(noise(10.0), 150, 700) * .35, 0.2)
# Copy five is at full scale in its first 0.06 s and, where the model stops, in its last 0.05 s. The end is cut, and the crack is 16 dB down, so that the murmur can be heard.
VOICE = Path(__file__).parent / "data/voice"
def copy(name, out, a=0.0, z=None, crack=1.0):
    sr, x = wavfile.read(VOICE / f"{name}.wav"); x = x.astype(float) / 32768; x = x[int(a * sr):int(z * sr) if z else None]; n = int(.12 * sr); g = np.ones(len(x)); g[:n] = crack + (1 - crack) * np.clip((np.arange(n) / sr - .09) / .03, 0, 1) if crack < 1 else 1; x *= g; f = int(.008 * sr)
    if a: x[:f] *= np.linspace(0, 1, f)
    x[-4 * f:] *= np.linspace(1, 0, 4 * f); wavfile.write(OUT / f"{out}.wav", sr, (x * 32767).astype(np.int16))
copy("16-up", "copy-high", z=3.5, crack=10 ** (-16 / 20)); copy("4-on-purpose", "copy-last", a=2.5, z=3.6)
print(len(list(OUT.glob("*.wav"))), "sounds")
