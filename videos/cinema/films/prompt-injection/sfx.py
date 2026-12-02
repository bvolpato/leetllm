#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.2", "scipy"]
# ///
"""The sounds of the film, at the marks of the scenes: the note of 2,600 Hz, a relay, hammers, pegs, the siren, rain that leaves a tree.
Reads audio/marks.json, writes assets/fx.wav (mono, 48 kHz, as long as the film)."""
import json
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
HERE, SR = Path(__file__).parent, 48000
rng = np.random.default_rng(2600)
doc = json.loads((HERE / "audio/marks.json").read_text())
out = np.zeros(int((doc["duration"] + 6) * SR)); dry = np.zeros_like(out)


def t(n): return np.arange(int(n * SR)) / SR
def put(x, at, gain=1.0, to=None):
    to = out if to is None else to; i = int(at * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[: max(0, len(to) - i)]; to[i : i + len(x)] += x * gain
def noise(n): return rng.standard_normal(int(n * SR))
def band(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def low(x, hi, order=2): return sosfilt(butter(order, hi, "lowpass", fs=SR, output="sos"), x)
def high(x, lo, order=2): return sosfilt(butter(order, lo, "highpass", fs=SR, output="sos"), x)
def env(n, a, r): e = np.ones(int(n * SR)); k = max(1, int(a * SR)); e[:k] = np.linspace(0, 1, k) ** 2; k = max(1, int(r * SR)); e[-k:] *= np.linspace(1, 0, k) ** 2; return e
def ring(f, long, parts=((1, 1), (2.76, 0.5), (5.4, 0.25), (8.9, 0.12))): x = t(long); return sum(a * np.exp(-x / (long * 0.22 / k**0.5)) * np.sin(2 * np.pi * f * k * x + rng.random() * 6) for k, a in parts if f * k < 16000)


A = 433.83  # 2,600 Hz is its E
def whistle(long, breath=0.25):
    """One note with the breath of a child in it: 2,600 Hz, and the small fall at its start."""
    x = t(long); f = 2600 * (1 - 0.012 * np.exp(-x / 0.03)) * (1 + 0.0012 * np.sin(2 * np.pi * 5.1 * x)); y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.04 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return (y * (1 - 0.06 * low(noise(long), 30) * 4) + breath * band(noise(long), 2300, 3000) + 0.10 * band(noise(long), 3800, 8000)) * env(long, 0.05, 0.12)
def hammer(hard=1.0):
    n = 0.10; y = band(noise(n), 1500, 7000) * np.exp(-t(n) * 120) * 1.0 + low(noise(n), 320) * np.exp(-t(n) * 55) * 2.4 + 0.35 * ring(1700 + 900 * rng.random(), n); return y * hard * (0.8 + 0.4 * rng.random())
def strike(at, seconds, rate=13.0, hard=1.0):
    k = 0.0
    while k < seconds:
        put(hammer(hard), at + k, 0.16); k += (1 / rate) * (0.7 + 0.7 * rng.random())
        if rng.random() < 0.16: k += 0.10
    put(band(noise(seconds), 900, 5200) * env(seconds, 0.05, 0.1), at, 0.006)
def peg(gain=1.0): n = 0.09; return (band(noise(n), 500, 4200) * np.exp(-t(n) * 85) + 0.5 * ring(620 + 260 * rng.random(), n, ((1, 1), (2.3, 0.5)))) * gain
def drop(deep=1.0, long=0.22): x = t(long); f = (700 + 500 * rng.random()) * deep * (1 + 1.4 * x / long); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 22) * env(long, 0.004, 0.05)
def splash(big=1.0):
    n = 1.1; y = band(noise(n), 400, 5200) * np.exp(-t(n) * 8) + low(noise(n), 240) * np.exp(-t(n) * 16) * 2.2
    for _ in range(26):
        d = drop(0.8 + 0.8 * rng.random()); i = int((0.05 + 0.75 * rng.random() ** 1.4) * SR); y[i : i + len(d)] += d[: len(y) - i] * 0.30 * rng.random()
    return y * big
def horn(seconds, rise=1.1, fall=1.4, top=470):
    x = t(seconds); up = 1 - np.exp(-x / rise * 2.6); down = np.clip((seconds - x) / fall, 0, 1); f = (70 + (top - 70) * up) * (0.35 + 0.65 * down**0.6); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin(k * ph + k) for k, a in ((1, 1), (2, 0.62), (3, 0.50), (4, 0.30), (5, 0.26), (6, 0.15), (8, 0.10)))
    return np.tanh(1.5 * y) * (0.3 + 0.7 * up) * env(seconds, 0.08, fall * 0.8) * down**0.4
def bird(at, gain):
    for k in range(rng.integers(2, 6)):
        n = 0.06 + 0.08 * rng.random(); x = t(n); f0 = 3000 + 2200 * rng.random(); f = f0 * (1 + (rng.random() - 0.4) * 0.5 * np.sin(np.pi * x / n)) * (1 + 0.04 * np.sin(2 * np.pi * 40 * x)); put(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.015, 0.03), at + k * (0.11 + 0.05 * rng.random()), gain * (0.5 + 0.5 * rng.random()))
def outdoors(at, long, wind=0.05, birds=1.0):
    n = max(0.6, long); w = low(noise(n), 500) * (0.6 + 0.4 * np.interp(t(n), np.linspace(0, n, 12), rng.random(12))); put(w * env(n, 0.25, 0.35), at, wind); put(band(noise(n), 2500, 8000) * env(n, 0.25, 0.35) * (0.5 + 0.5 * np.interp(t(n), np.linspace(0, n, 16), rng.random(16))), at, wind * 0.10)
    k = 0.2
    while k < n - 0.3: put(drop(0.7 + 1.1 * rng.random()), at + k, 0.020 + 0.035 * rng.random() ** 2); k += 0.12 + 0.55 * rng.random()
    k = 0.8 + 2 * rng.random()
    while k < n - 0.6 and birds: bird(at + k, 0.022 * birds); k += 1.8 + 3.2 * rng.random()
def indoors(at, long):
    n = max(0.6, long); put(low(noise(n), 160) * env(n, 0.3, 0.3), at, 0.05); put(band(noise(n), 2500, 7000) * env(n, 0.3, 0.3), at, 0.0016)
    for k in np.arange(0.3, n - 0.2, 1.0): put(band(noise(0.03), 1800, 5200) * np.exp(-t(0.03) * 220), at + k, 0.030)
    k = 1.5
    while k < n - 1 : bird(at + k, 0.006); k += 2.5 + 4 * rng.random()


for m in doc["marks"]:
    n, at, long = m["name"], m.get("time", m.get("at")), m.get("seconds", 0)
    if n == "outdoors": outdoors(at, long)
    elif n == "roof-air": outdoors(at, long, 0.09, 0.7); put(band(noise(long), 250, 700) * env(long, 0.6, 0.5) * (0.4 + 0.6 * np.interp(t(long), np.linspace(0, long, 8), rng.random(8))), at, 0.05)
    elif n == "indoors": indoors(at, long)
    elif n in ("step", "step2"): put(splash(1.0 if n == "step" else 1.2), at - 0.01, 0.34); put(low(noise(0.2), 120) * np.exp(-t(0.2) * 24), at - 0.01, 1.6)
    elif n == "note": put(whistle(1.15), at, 0.17, dry); put(whistle(1.15, 0.1), at, 0.05)
    elif n == "note-end": put(whistle(1.35), at, 0.17, dry); put(whistle(1.35, 0.1), at, 0.05); put(whistle(3.0, 0.01) * np.linspace(1, 0, int(3.0 * SR)) ** 1.6, at + 1.0, 0.030)
    elif n == "note-wire": x = t(2.7); put((np.sin(2 * np.pi * 2600 * x) * 0.25 + np.sin(2 * np.pi * A / 4 * 1.5 * x) + 0.5 * np.sin(2 * np.pi * A / 2 * 1.5 * x)) * env(2.7, 0.2, 0.6), at, 0.05); put(whistle(2.5, 0.02) * env(2.5, 0.4, 0.9), at, 0.018)
    elif n == "relay":
        for d, g in ((0, 1.0), (0.045, 0.6), (0.13, 0.35)): put((band(noise(0.09), 400, 3600) * np.exp(-t(0.09) * 70) + low(noise(0.09), 180) * np.exp(-t(0.09) * 40) * 3 + 0.4 * ring(420, 0.09)), at + d, 0.40 * g)
        put(band(noise(1.5), 300, 3000) * env(1.5, 0.01, 1.2), at + 0.2, 0.004)
    elif n == "talk":
        # Two voices in a wire: no word can be heard.
        L = 7.6; x = t(L); src = np.sign(np.sin(2 * np.pi * np.cumsum(118 * (1 + 0.10 * np.interp(x, np.linspace(0, L, 60), rng.standard_normal(60)))) / SR)) * 0.5 + 0.2 * noise(L); y = np.zeros_like(x)
        for c in range(26):
            i = int(c * L / 26 * SR); k = int(L / 26 * SR * 1.2); seg = src[i : i + k]; f1, f2 = 350 + 450 * rng.random(), 1000 + 1100 * rng.random(); s = band(seg, f1 * 0.8, f1 * 1.2) + 0.6 * band(seg, f2 * 0.9, f2 * 1.1); y[i : i + k] += s * np.hanning(len(s)) * (0.3 + 0.7 * rng.random())
        put(band(y, 400, 2600) * env(L, 0.4, 0.8), at, 0.055); put(np.sin(2 * np.pi * 50 * x) * env(L, 0.5, 1.0), at, 0.012)
    elif n in ("fall", "last"): put(drop(0.9, 0.3), at + 0.30, 0.16); put(ring(A * 3, 0.9, ((1, 1), (2, 0.3))), at + 0.30, 0.014)
    elif n == "gone": put(low(noise(1.4), 900) * env(1.4, 0.5, 0.8), at - 0.5, 0.16); put(band(noise(1.4), 2000, 7000) * env(1.4, 0.6, 0.7), at - 0.5, 0.012)
    elif n == "mail": put(ring(A * 2, 0.9, ((1, 1), (2, 0.15))), at, 0.07); put(ring(A * 3, 0.8, ((1, 1),)), at + 0.11, 0.06); put(low(noise(0.4), 130) * np.sign(np.sin(2 * np.pi * 150 * t(0.4))) * env(0.4, 0.02, 0.1), at, 0.22)
    elif n == "keys":
        L = 1.3; put(band(noise(L), 1800, 9000) * env(L, 0.15, 0.4) * np.linspace(0.3, 1.0, int(L * SR)), at, 0.045)
        for k in range(14): put(ring(2600 + 2600 * rng.random(), 0.16, ((1, 1), (2.3, 0.5))), at + 1.2 * rng.random(), 0.035)
    elif n == "reads": put(ring(A * 2.5, 0.5, ((1, 1),)), at, 0.03)
    elif n == "sent": put(band(noise(0.45), 900, 6500) * env(0.45, 0.15, 0.25), at, 0.06); put(ring(A * 1.5, 0.8, ((1, 1), (2, 0.2))), at + 0.15, 0.06)
    elif n == "typing": strike(at, long, 13)
    elif n == "strike-shout": strike(at, long, 17, 2.3)
    elif n in ("strike-quiet", "strike-flowers"): strike(at, long, 15, 0.42)
    elif n.startswith("strike"): strike(at, long, 13)
    elif n == "pegs" or n == "pegs100":
        for k in range(100): put(peg(), at - 0.12 + 0.55 * k / 99 + 0.01 * rng.random(), 0.11 if n == "pegs" else 0.16)
    elif n == "peg": put(peg(1.6), at + 0.07, 0.34)
    elif n == "clap": put(peg(1.5), at, 0.30); put(band(noise(0.05), 1500, 5200) * np.exp(-t(0.05) * 120), at, 0.10)
    elif n == "tug": put(ring(92, 0.5, ((1, 1), (2.01, 0.6), (3.02, 0.3))), at, 0.10); put(band(noise(0.16), 300, 2200) * np.exp(-t(0.16) * 26), at, 0.14); put(low(noise(0.2), 160) * np.exp(-t(0.2) * 22), at, 0.7)
    elif n == "pegs-fall":
        # They let go, fall for half a second, and jump on the stone. One rolls.
        for k in range(100):
            b = at + 0.02 + 0.34 * rng.random(); put(peg(0.8), b, 0.07); h = b + 0.507; v = 1.0
            for q in range(4): put(peg(1.0) + 0.6 * np.pad(ring(1150 + 500 * rng.random(), 0.06), (0, max(0, int(0.09 * SR) - int(0.06 * SR))))[: int(0.09 * SR)], h, 0.13 * v); h += 0.34 * v * (0.6 + 0.6 * rng.random()); v *= 0.38
        for k in range(16): put(peg(0.7), at + 1.05 + 0.9 * (k / 15) ** 1.5, 0.11 * (1 - k / 20))
    elif n == "sill":
        x = t(long); put(horn(long + 0.4, 0.2, 0.3, 350) * 0.9, at, 0.07); put(low(noise(long), 130, 3) * env(long, 0.05, 0.1), at, 1.1)
        for k in np.arange(0, long, 0.035): put(drop(0.8 + 1.3 * rng.random(), 0.09), at + k, 0.05 + 0.05 * rng.random()); put(band(noise(0.02), 2500, 9000) * np.exp(-t(0.02) * 260), at + k, 0.05)
    elif n == "swing":
        put(low(horn(long, 0.05, 0.9, 340), 420), at, 0.12)
        for k in range(3): put(band(noise(0.5), 500, 1500) * env(0.5, 0.2, 0.25) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * t(0.5)))), at + 0.1 + 0.73 * k, 0.018 * (1 - 0.25 * k))
        put(band(noise(long), 900, 5200) * env(long, 0.1, 0.4) * (0.5 + 0.5 * np.sin(2 * np.pi * 17 * t(long))), at, 0.018)
    elif n == "order-pulse": put((np.sin(2 * np.pi * 2600 * t(0.22)) * 0.6 + band(noise(0.22), 1800, 4200) * 0.5) * env(0.22, 0.004, 0.18), at, 0.026); put(ring(A / 2, 0.5, ((1, 1), (2, 0.4), (6, 0.2))), at, 0.05)
    elif n == "note-far": put(low(whistle(1.3, 0.05), 4200) * env(1.3, 0.2, 0.5), at, 0.035)
    elif n == "pegs19":
        for k in range(19): put(peg(1.2), at + 0.45 * k / 18, 0.20)
        put(horn(1.5, 1.3, 0.8, 190), at + 0.1, 0.06)
    elif n == "worse":
        for k in range(100): put(peg(1.2), at - 0.05 + 0.75 * k / 99, 0.16)
        put(horn(1.9, 0.9, 1.0, 330), at + 0.1, 0.09)
    elif n == "tight": put(ring(98, 0.9, ((1, 1), (2.01, 0.6), (3.02, 0.3))), at, 0.12); put(band(noise(0.6), 300, 1500) * env(0.6, 0.3, 0.2), at, 0.05)
    elif n == "still": put(band(noise(1.6), 1400, 6000) * env(1.6, 0.1, 1.2) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.6 * t(1.6))), at, 0.022)
    elif n == "siren-short": put(horn(1.5, 0.7, 0.9, 420), at, 0.16)
    elif n == "siren":
        put(horn(4.0, 0.35, 1.3, 520), at - 0.04, 0.215); put(horn(4.0, 0.5, 1.3, 518), at + 0.09, 0.09); put(np.sin(2 * np.pi * (42 * t(2.0) + 20 * (1 - np.exp(-t(2.0) * 8)) / 8)) * np.exp(-t(2.0) * 2.2), at, 0.50)
        L = 3.8; x = t(L); rain = high(noise(L), 900) * (np.clip(x / 0.5, 0, 1) ** 2) * np.exp(-np.clip(x - 1.5, 0, 9) * 1.15); put(rain, at + 0.05, 0.068); put(band(noise(L), 250, 1400) * np.clip((x - 0.7) / 0.35, 0, 1) ** 2 * np.exp(-np.clip(x - 1.15, 0, 9) * 2.0), at, 0.23)
        for _ in range(240): put(drop(0.6 + 1.2 * rng.random()), at + 0.9 + 2.6 * rng.random() ** 1.3, 0.05 * rng.random())
    elif n == "letters":
        k, gap = 0.1, 1.0
        while k < long:
            put(band(noise(0.16), 900, 6000) * env(0.16, 0.05, 0.08), at + k, 0.07); put(band(noise(0.10), 300, 3800) * np.exp(-t(0.10) * 45), at + k + 0.42, 0.14); u = k / long; gap = 1.1 * (1 - u) ** 1.6 + 0.045; k += gap * (0.7 + 0.6 * rng.random())
        for d in (0.0, 0.19, 0.38): put(low(noise(0.2), 500) * np.exp(-t(0.2) * 32), at + long * 0.20 + d, 0.9)
    elif n == "tries":
        k = 0.0
        while k < long: put(band(noise(0.10), 900, 6000) * np.exp(-t(0.10) * 38), at + k, 0.10 + 0.05 * rng.random()); k += 0.022 + 0.05 * (1 - k / long)
    elif n == "stay": put(low(noise(0.5), 140) * np.exp(-t(0.5) * 11), at, 1.2); put(band(noise(0.3), 400, 3000) * np.exp(-t(0.3) * 20), at, 0.25)
    elif n == "wire2": L = 1.6; put(band(noise(L), 700, 2600) * env(L, 0.4, 0.3) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 13 * t(L)))), at - 1.5, 0.05); put(ring(A / 4, 2.6, ((1, 1), (1.5, 0.5), (2, 0.5), (3, 0.3), (6, 0.1))), at + 0.2, 0.16)
    elif n == "cut-plate":
        for k in np.arange(0, long, 0.07): put(band(noise(0.06), 1800, 8000) * np.exp(-t(0.06) * 70) + 0.2 * ring(3100, 0.06), at + k, 0.055 * (0.6 + 0.8 * rng.random()))
    elif n == "shears":
        put(band(noise(0.4), 1800, 9000) * env(0.4, 0.28, 0.06), at - 0.36, 0.06)
        for d, g in ((0.0, 1), (0.06, 0.8)): put(band(noise(0.16), 700, 8000) * np.exp(-t(0.16) * 40) + 0.7 * ring(2300, 0.16) + low(noise(0.16), 200) * np.exp(-t(0.16) * 30) * 2, at + d, 0.36 * g); put(ring(88, 0.8, ((1, 1), (2, 0.5), (3, 0.3))), at + d, 0.16 * g)
    elif n == "glass": put(low(noise(0.7), 300) * env(0.7, 0.4, 0.2), at - 0.6, 0.18); put(ring(1240, 1.6, ((1, 1), (2.4, 0.6), (4.1, 0.3))), at + 0.12, 0.05); put(low(noise(0.3), 150) * np.exp(-t(0.3) * 18), at + 0.12, 1.3)
    elif n == "wheels":
        for k in range(26): put(peg(1.0), at + long * (1 - (1 - k / 25) ** 0.45), 0.15)
    elif n == "click":
        for d in (0.0, 0.33, 0.62, 1.0): put(peg(1.3), at + d, 0.24)
    elif n == "stamp": put(low(noise(0.35), 190) * np.exp(-t(0.35) * 20), at, 2.4); put(band(noise(0.1), 300, 2600) * np.exp(-t(0.1) * 50), at, 0.40)
    elif n == "shoes":
        for k in range(3): put(band(noise(0.07), 600, 3600) * np.exp(-t(0.07) * 80) + low(noise(0.07), 200) * np.exp(-t(0.07) * 50), at + 0.5 * k, 0.11)
    elif n == "reach": put(ring(A / 2, 2.4, ((1, 1), (1.5, 0.6), (2, 0.4), (3, 0.2))), at, 0.07)
    elif n == "hundred":
        # The loudest second of the film is its first: a hundred hammers, and the room.
        L = long; put(np.sin(2 * np.pi * (36 * t(2.4) + 26 * (1 - np.exp(-t(2.4) * 9)) / 9)) * np.exp(-t(2.4) * 1.7), at, 1.25); put(band(noise(0.25), 300, 8000) * np.exp(-t(0.25) * 20), at, 1.1)
        for k in range(560): put(hammer(1.6), at + 0.006 + (L - 0.2) * (k / 560) ** 1.12 + 0.01 * rng.random(), 0.30 - 0.15 * k / 560)
        x = t(L); y = sum(np.sign(np.sin(2 * np.pi * A * r * x + rng.random() * 6)) * a for r, a in ((1 / 8, 1.0), (1 / 4, 0.8), (3 / 8, 0.7), (1 / 2, 0.4), (0.6, 0.3))); put(low(y, 620) * env(L, 0.01, 1.2) * (0.55 + 0.45 * np.exp(-x * 1.2)), at, 0.13)
        put(band(noise(L), 1800, 9000) * env(L, 0.02, 1.0) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)), at, 0.12); put(low(noise(L), 110, 3) * env(L, 0.02, 1.0), at, 1.5)
        # Under the roof: the same blows, dull.
        for k in range(90): put(low(hammer(1.0), 260), at + L + 0.1 + 2.6 * (k / 90) ** 0.8, 0.30 * (1 - k / 90) ** 1.4)
    elif n == "ride": put(band(noise(1.8), 300, 2400) * env(1.8, 1.4, 0.1), at, 0.12); put(low(noise(1.8), 200) * env(1.8, 1.5, 0.08), at, 0.45)
    elif n == "wind": pass
    elif n == "bird": [bird(at + d, 0.07) for d in (0.0, 0.55)]
# A room: the same sound, later and darker. The whistle has the street.
wet = np.zeros_like(out)
for d, g in ((0.031, 0.20), (0.067, 0.16), (0.109, 0.13), (0.163, 0.11), (0.239, 0.085), (0.331, 0.065), (0.457, 0.05), (0.62, 0.035), (0.83, 0.025)): i = int(d * SR); wet[i:] += (out + dry)[:-i] * g
out += dry + low(wet, 2800)
print("peak before", round(float(np.abs(out).max()), 2)); out = np.tanh(out * 0.62) * 0.98
wavfile.write(HERE / "assets/fx.wav", SR, (out[: int(doc["duration"] * SR)] * 32000).astype(np.int16))
print("assets/fx.wav", round(doc["duration"], 2), "s,", len(doc["marks"]), "marks")
