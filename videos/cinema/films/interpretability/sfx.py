#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.2", "scipy"]
# ///
"""The sounds of the film that the library does not have: steel wires that ring and that a bow plays, cork and felt, a wood that grows.
Reads audio/marks.json and data/forest.json, writes assets/fx.wav (mono, 48 kHz, as long as the film).
The pitch of a wire is our choice: wire i has a place in the scale of E minor without F sharp and C, over four octaves. Wire 28004 is the E at 659 Hz.
How loud each wire is in a chord is data: the strength at that word."""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
HERE, SR = Path(__file__).parent, 48000
rng = np.random.default_rng(28004)
doc = json.loads((HERE / "audio/marks.json").read_text())
forest = json.loads((HERE / "data/forest.json").read_text())
out = np.zeros(int((doc["duration"] + 8) * SR))
wet = np.zeros_like(out)
t = lambda n: np.arange(int(n * SR)) / SR
noise = lambda n: rng.standard_normal(int(n * SR))
band = lambda x, lo, hi, o=2: sosfilt(butter(o, [lo, hi], "bandpass", fs=SR, output="sos"), x)
low = lambda x, hi, o=2: sosfilt(butter(o, hi, "lowpass", fs=SR, output="sos"), x)
high = lambda x, lo, o=2: sosfilt(butter(o, lo, "highpass", fs=SR, output="sos"), x)


def put(x, at, gain=1.0, room=0.3):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    x = x[: max(0, len(out) - i)]
    out[i : i + len(x)] += x * gain
    wet[i : i + len(x)] += x * gain * room


def env(n, a, r):
    e = np.ones(int(n * SR)); k = max(1, int(a * SR)); e[:k] = np.linspace(0, 1, k) ** 1.5; k = max(1, int(r * SR)); e[-k:] *= np.linspace(1, 0, k) ** 1.5
    return e


SCALE = [0, 3, 5, 7, 10]
def pitch(i):
    if i == 28004: return 659.26
    k = (i * 2654435761) % 4294967296 / 4294967296 * 20
    k = int(k); return 82.41 * 2 ** ((SCALE[k % 5] + 12 * (k // 5)) / 12)


def struck(f, long, hard=1.0):
    """A steel wire that is struck: partials a little too high, each with its own life, and two planes of swing that beat."""
    x = t(long); y = np.zeros_like(x)
    for k in range(1, 15):
        fk = f * k * np.sqrt(1 + 0.00025 * k * k)
        if fk > 15000: break
        a = np.sin(np.pi * k * 0.135) / k ** (1.15 - 0.25 * hard); life = long * 0.36 / (1 + 0.16 * (k - 1)) * (700 / (f + 400)) ** 0.35
        y += a * np.exp(-x / life) * (np.sin(2 * np.pi * fk * x) + 0.6 * np.sin(2 * np.pi * fk * 1.0009 * x + rng.random() * 6))
    n = int(0.012 * SR); y[:n] += band(noise(0.02), 1500, 9000)[:n] * np.linspace(1, 0, n) ** 2 * 0.5 * hard
    y[:96] *= np.linspace(0, 1, 96)
    return y / 2.2


def bowed(f, long, hard, attack=0.12, rough=0.0, bend=None):
    """A wire under a bow: the corner of Helmholtz runs up and down it, hair and rosin hiss, and a hard bow scratches."""
    x = t(long)
    vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.1 * x) * np.minimum(1, x / 0.7) + 0.0011 * low(noise(long), 6) * 8 * (1 + 5 * rough)
    if bend is not None: vib = vib * bend(x)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR; y = np.zeros_like(x)
    bright = 1.35 - 0.45 * hard
    for k in range(1, 40):
        if f * k > 14000: break
        body = 1 + 0.9 * np.exp(-((f * k - 290) / 90) ** 2) + 0.8 * np.exp(-((f * k - 640) / 160) ** 2) + 0.6 * np.exp(-((f * k - 2600) / 900) ** 2)
        y += np.sin(k * ph + 0.4 * k * k * 0.01) / k ** bright * body
    hiss = band(noise(long), 1800, 9500) * (0.16 + 0.5 * rough)
    pulses = np.sign(np.sin(ph)) * 0.5 + 0.5
    y = y * 0.5 + hiss * (0.4 + 0.6 * pulses)
    if rough > 0:
        crack = (rng.random(len(x)) < 0.004 * rough).astype(float) * rng.standard_normal(len(x)); y += band(np.convolve(crack, np.exp(-np.arange(400) / 60), "same"), 600, 7000) * 9 * rough
        y = np.tanh(y * (1 + 1.8 * rough))
    a = np.minimum(1, x / attack) ** 1.3
    return y * a * np.minimum(1, (long - x) / 0.25) * 0.42


def chord(text, word, long, hero=1.0, gain=1.0):
    w = forest["texts"][text]["words"][word]["wires"]; y = np.zeros(int((long + 0.4) * SR)); big = max(v for _, v in w)
    for i, v in w:
        a = (v / 700) ** 0.8 * 0.11
        if i == 28004: a = 0.95 * hero * (v / 532) ** 0.5
        p = struck(pitch(i), long * (1.25 if i == 28004 else 0.8), 0.9 if i == 28004 else 0.4) * a
        k = 0 if i == 28004 else int(rng.random() * 0.05 * SR); p = p[: len(y) - k]; y[k : k + len(p)] += p
    return y * gain


def cork(f=420):
    x = t(0.12); return (np.sin(2 * np.pi * f * x * (1 - 0.5 * x)) * np.exp(-x * 70) + band(noise(0.12), 500, 2600) * np.exp(-x * 120) * 0.6) * 0.8


def drop_(big=1.0):
    x = t(0.5); f0 = 620 / big; y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.2 * x * (x < 0.09))) / SR) * np.exp(-x * 16) * np.minimum(1, x / 0.012); s = band(noise(0.5), 900, 7000) * np.exp(-x * 34) * 0.35
    return (y * 0.7 + s) * 0.8


def splash(n=0.6):
    x = t(n); return band(noise(n), 400, 5200) * np.exp(-x * 7) * np.minimum(1, x / 0.015) * (0.7 + 0.3 * np.sin(x * 60 + 3 * np.sin(x * 31)))


def paper(n=0.25):
    x = t(n); return band(noise(n), 1600, 8500) * np.exp(-x * 13) * (0.5 + 0.5 * np.abs(np.sin(x * 95)))


NAMES = {"en": (0, 4), "fr": (1, 3), "es": (2, 2), "ja": (3, 1), "ru": (4, 3), "zh": (5, 11)}
OTHER = [(6, 2), (9, 1), (11, 3)]
count = {}
for m in doc["marks"]:
    n, at = m["name"], m["time"]; count[n] = count.get(n, 0) + 1
    if n == "first-ring": put(chord(0, 4, 4.5, 1.0, 0.75), at, 0.55, 0.6)
    elif n == "pulse": put(struck(659.26, 1.6), at, 0.15, 0.6)
    elif n == "rang": put(struck(659.26, 2.4), at, 0.24, 0.6)
    elif n == "touch": put(band(noise(0.3), 900, 6000) * np.exp(-t(0.3) * 22), at, 0.10)
    elif n == "tone-cut":
        y = bowed(659.26, 0.9, 0.7, 0.05, 0.25); y[int(0.44 * SR):] = 0; y[int(0.43 * SR):int(0.44 * SR)] *= np.linspace(1, 0, int(0.44 * SR) - int(0.43 * SR)); put(y, at, 0.42, 0.0)
    elif n == "step": put(splash(0.5) * 0.8 + low(splash(0.5), 700) * 0.6, at, 0.055, 0.5)
    elif n == "drop-big": put(drop_(1.5), at, 0.34, 0.6); put(splash(0.5), at, 0.10, 0.5)
    elif n == "drop": put(drop_(1.0), at, 0.26, 0.5)
    elif n == "knocks":
        y = np.zeros(int(1.2 * SR))
        for k in range(420):
            i = int(abs(rng.standard_normal()) * 0.10 * SR); p = cork(300 + 600 * rng.random()) * (0.06 + 0.10 * rng.random()); y[i : i + len(p)] += p[: len(y) - i]
        put(y, at, 0.30, 0.5)
    elif n == "cork": put(cork(330), at, 0.26, 0.4); put(cork(250), at + 0.13, 0.10, 0.4)
    elif n == "wires-down":
        x = t(4.6); y = sum(band(noise(4.6), f * 0.985, f * 1.015) * (0.5 + 0.5 * np.sin(x * (3 + k) + k)) for k, f in enumerate((1320, 1760, 2350, 3140, 4200))) * np.sin(np.pi * x / 4.6) ** 1.2; put(y, at, 0.20, 0.6)
        for k in range(26): put(struck(pitch(rng.integers(65536)) * 2, 1.4, 0.2), at + 0.8 + 3.2 * rng.random(), 0.025, 0.7)
    elif n == "ratchet":
        k = count[n]; x = t(0.35)
        for j in range(5): put(band(noise(0.05), 1400, 7000) * np.exp(-t(0.05) * 160), at + j * 0.048, 0.16, 0.3)
        put(bowed(150 * 1.22 ** k, 0.5, 0.5, 0.1, 0.2, lambda q: 1 + 0.10 * np.minimum(1, q / 0.28)) * np.exp(-t(0.5) * 5), at, 0.10, 0.4)
    elif n == "tight":
        x = t(1.6); y = sum(np.sin(2 * np.pi * np.cumsum(f * (0.6 + 0.4 * np.minimum(1, x / 0.5))) / SR) for f in (329.6, 392, 493.9, 587.3, 659.3, 784)) * np.minimum(1, x / 0.4) * np.exp(-np.maximum(0, x - 0.5) * 4) / 6; put(y, at, 0.22, 0.7)
    elif n == "seventy": put(chord(0, 9, 5.0, 0.0, 1.0), at, 0.42, 0.9)
    elif n == "felt-up": put(low(noise(0.3), 900) * np.exp(-t(0.3) * 12) * np.minimum(1, t(0.3) / 0.02), at - 0.02, 0.30, 0.2)
    elif n == "ring-one": put(struck(659.26, 3.4), at, 0.30, 0.6)
    elif n == "ring-photo": put(struck(659.26, 4.0), at, 0.34, 0.6)
    elif n.startswith("chord-"): put(chord(*NAMES[n[6:]], 2.6, 1.0, 0.8), at, 0.27, 0.6)
    elif n.startswith("other-"): put(chord(*OTHER[int(n[-1])], 1.8, 0.0, 0.7), at, 0.30, 0.6)
    elif n == "slip": put(paper(0.22), at - 0.02, 0.10, 0.3); put(drop_(0.8) * 0.5, at, 0.07, 0.4)
    elif n == "pencil":
        y = np.zeros(int(2.4 * SR)); k = 0.0
        while k < 2.2: L = 0.07 + 0.12 * rng.random(); q = band(noise(L), 1800, 7500) * np.sin(np.pi * np.linspace(0, 1, int(L * SR))) ** 0.7; i = int(k * SR); y[i : i + len(q)] += q[: len(y) - i]; k += L + 0.03 + 0.09 * rng.random()
        put(y, at, 0.10, 0.15)
    elif n == "bowed": put(bowed(329.63, 6.2, 0.6, 0.5) * 0.6 + bowed(659.26, 6.2, 0.5, 0.6) * 0.5, at, 0.22, 0.8)
    elif n == "bow-1": put(bowed(659.26, 3.0, 0.45, 0.3), at, 0.17, 0.5)
    elif n == "bow-2": put(bowed(659.26, 3.0, 0.75, 0.12, 0.18) + 0.4 * bowed(329.63, 3.0, 0.7, 0.12, 0.1), at, 0.24, 0.5)
    elif n == "bow-3": put((bowed(659.26, 5.2, 1.0, 0.05, 0.75) + 0.6 * bowed(329.63, 5.2, 0.9, 0.05, 0.4)) * np.linspace(0.75, 1.25, int(5.2 * SR)), at, 0.30, 0.45)
    elif n == "ink": put(band(noise(1.2), 2400, 6500) * np.abs(np.sin(t(1.2) * 37)) * env(1.2, 0.05, 0.3), at, 0.030, 0.2)
    elif n == "shake":
        x = t(1.5); y = low(noise(1.5), 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * 9.4 * x)) ** 3 * np.sin(np.pi * x / 1.5) ** 0.5 + band(noise(1.5), 2500, 9000) * np.sin(np.pi * x / 1.5) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 9.4 * x)); put(y, at, 0.36, 0.5)
        put(splash(0.8), at - 0.9, 0.12, 0.8)
        for k in range(30): put(drop_(0.7) * 0.5, at + 0.2 + 1.6 * rng.random(), 0.05, 0.5)
    elif n == "bark": pass
    elif n == "note":
        # A bar of wood for each card that is right, one step higher each time.
        f = 329.63 * 2 ** ([0, 3, 5, 7, 10, 12, 15, 17, 19][(count[n] - 1) % 9] / 12); x = t(1.1); y = (np.sin(2 * np.pi * f * x) * np.exp(-x * 6.5) + 0.35 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x * 19) + 0.12 * np.sin(2 * np.pi * f * 9.2 * x) * np.exp(-x * 45)); y[:200] += noise(0.01)[:200] * 0.2; put(y, at, 0.20, 0.5); put(paper(0.2), at, 0.07, 0.3)
    elif n == "sun":
        x = t(3.4); y = sum(np.sin(2 * np.pi * f * x + k) * (0.6 + 0.4 * np.sin(x * (1.3 + 0.4 * k))) for k, f in enumerate((329.63, 493.88, 659.26, 987.77, 1318.5))) / 5 * np.minimum(1, x / 0.6) * np.exp(-np.maximum(0, x - 1.2) * 1.2); put(y, at - 0.15, 0.16, 1.0); put(struck(659.26, 3.0, 0.7), at, 0.16, 0.8)
    elif n == "hang": put(paper(0.16), at, 0.07, 0.4); put(cork(900 + 60 * (count[n] % 5)) * 0.5, at, 0.07, 0.5)
    elif n == "flip": put(paper(0.35), at, 0.16, 0.3)
    elif n == "gust":
        x = t(2.6); put(band(noise(2.6), 250, 2600) * np.sin(np.pi * np.minimum(1, x / 1.4) * 0.5) ** 2 * np.exp(-np.maximum(0, x - 0.8) * 1.8), at - 0.2, 0.22, 0.5)
        for k in range(16): put(paper(0.3), at + 0.1 + 1.3 * rng.random(), 0.06, 0.4)
    elif n == "hit":
        L = 8.6; x = t(L)
        for f, g in ((82.41, 0.9), (123.47, 0.55), (164.81, 0.8), (246.94, 0.45), (329.63, 0.5), (493.88, 0.22), (659.26, 0.20)): put(bowed(f, L, 0.55, 0.06, 0.05) * np.exp(-x * 0.16) * (1 + 0.7 * np.exp(-x * 2.2)), at, 0.27 * g, 1.0)
        put(low(noise(1.2), 90, 3) * np.exp(-t(1.2) * 3.2), at, 2.0, 0.4); put(struck(82.41, 6.0, 1.0), at, 0.8, 0.9)
        # Bark bursts up: it tears, cracks and splinters. Then wood creaks, and needles come.
        z = t(1.1); tear = band(noise(1.1), 500, 5200) * (0.35 + 0.65 * (rng.random(len(z)) < 0.25)) * np.minimum(1, z / 0.02) * np.exp(-z * 2.1); put(np.tanh(tear * 2.2), at + 0.01, 0.30, 0.5)
        for k in range(60): put(band(noise(0.03), 900 + 1500 * rng.random(), 6000) * np.exp(-t(0.03) * 190), at + 0.02 + 0.95 * rng.random() ** 1.3, 0.22 + 0.2 * rng.random(), 0.4)
        for k in range(150):
            d = 5.2 * rng.random() ** 1.4; q = band(noise(0.06), 300 + 900 * rng.random(), 2500 + 3000 * rng.random()) * np.exp(-t(0.06) * (60 + 90 * rng.random())); put(q, at + 0.1 + d, 0.10 + 0.10 * rng.random(), 0.6)
        for k in range(16):
            d = 0.3 + 5.0 * rng.random(); z = t(0.7); f = 110 + 160 * rng.random(); y = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * z) * (1 + 0.2 * rng.random())) / SR)) * (rng.random(len(z)) < 0.6); put(band(y, 250, 1900) * np.sin(np.pi * z / 0.7) ** 2, at + d, 0.040, 0.8)
        put(band(noise(L), 1800, 7500) * np.minimum(1, x / 3.5) * np.minimum(1, (L - x) / 1.5) * (0.7 + 0.3 * np.sin(x * 1.3)), at, 0.028, 0.6)
    elif n == "bowed-2": put(bowed(392.0, 4.6, 0.6, 0.3) + 0.5 * bowed(784.0, 4.6, 0.5, 0.4), at, 0.18, 0.8)
    elif n == "bowed-3": put(bowed(246.94, 5.4, 0.6, 0.3) + 0.5 * bowed(493.88, 5.4, 0.5, 0.4), at, 0.19, 0.8)
    elif n == "wings":
        for k in range(7): put(low(noise(0.09), 1500) * np.sin(np.pi * np.linspace(0, 1, int(0.09 * SR))) ** 2, at + k * 0.072, 0.22, 0.4)
    elif n == "lands": put(splash(0.5), at, 0.14, 0.5); put(drop_(1.1), at, 0.12, 0.5)
    elif n == "drain":
        x = t(2.2); y = band(noise(2.2), 300, 5200) * np.exp(-x * 1.4) * 0.5 + sum(np.sin(2 * np.pi * np.cumsum(f * np.exp(-x * 0.10)) / SR) for f in (164.8, 246.9, 329.6, 493.9)) * np.exp(-x * 2.2) * 0.22; put(y, at, 0.30, 0.9)
        put(low(noise(0.4), 700) * np.exp(-t(0.4) * 11), at + 1.72, 0.55, 0.3)
    elif n == "lift": put(band(noise(0.4), 1200, 6000) * np.exp(-t(0.4) * 9), at, 0.06, 0.3)
    elif n == "last": put(bowed(659.26, 4.2, 0.65, 0.18) + 0.7 * bowed(329.63, 4.2, 0.6, 0.25) + 0.5 * bowed(164.81, 4.2, 0.55, 0.3), at, 0.13, 0.9)
# A wide and foggy room.
n = int(2.6 * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 2.4); ir = low(high(ir, 180), 5200); ir[: int(0.02 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
out += fftconvolve(wet, ir)[: len(out)] * 0.55
out = np.tanh(out * 0.95)
print("peak", round(float(np.abs(out).max()), 3))
(HERE / "assets").mkdir(exist_ok=True)
wavfile.write(HERE / "assets/fx.wav", SR, (out / max(1.0, np.abs(out).max()) * 0.98 * 32767).astype(np.int16))
