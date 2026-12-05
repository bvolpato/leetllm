#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.2", "scipy"]
# ///
"""The sounds of the film that the library does not have: bells, molten metal, chains, the question. Reads audio/marks.json, writes assets/fx.wav (mono, 48 kHz, as long as the film)."""
import json, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
HERE, SR = Path(__file__).parent, 48000
rng = np.random.default_rng(108)
doc = json.loads((HERE / "audio/marks.json").read_text())
out = np.zeros(int((doc["duration"] + 6) * SR))


def t(n): return np.arange(int(n * SR)) / SR
def put(x, at, gain=1.0):
    i = int(at * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[: max(0, len(out) - i)]; out[i : i + len(x)] += x * gain
def noise(n): return rng.standard_normal(int(n * SR))
def band(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def low(x, hi, order=2): return sosfilt(butter(order, hi, "lowpass", fs=SR, output="sos"), x)
def env(n, a, r): e = np.ones(int(n * SR)); k = int(a * SR); e[:k] = np.linspace(0, 1, k) ** 2; k = int(r * SR); e[-k:] *= np.linspace(1, 0, k) ** 2; return e


PARTS = [(0.5, 0.62, 1.0), (1.0, 0.45, 0.62), (1.19, 0.55, 0.52), (1.5, 0.22, 0.36), (2.0, 0.80, 0.34), (2.52, 0.30, 0.22), (2.66, 0.26, 0.20), (3.01, 0.42, 0.17), (4.17, 0.30, 0.11), (5.43, 0.20, 0.08), (6.8, 0.13, 0.06), (8.2, 0.08, 0.05)]
def bell(f, long, hard=1.0):
    """A church bell: hum, prime, tierce, quint, nominal and what is above, each with its own life, and each double, so that it beats."""
    x = t(long * 1.15); y = np.zeros_like(x)
    for k, a, life in PARTS:
        if f * k > 16000: continue
        d = 0.0012 * (1 + rng.random()); a = a * (hard if k > 2.2 else 1.0)
        y += a * np.exp(-x / (long * life * 0.42)) * (np.sin(2 * np.pi * f * k * x + rng.random() * 6) + 0.7 * np.sin(2 * np.pi * f * k * (1 + d) * x + rng.random() * 6))
    n = min(len(y), int(0.05 * SR)); y[:n] += band(noise(0.05), 900, min(9000, f * 14))[:n] * np.exp(-t(0.05) * 90)[:n] * 2.2 * hard
    y[:48] *= np.linspace(0, 1, 48)
    return y / 3.2


# The tune of the words, in D minor.
TUNE = [293.7, 220.0, 349.2, 392.0, 440.0, 587.3, 523.3, 440.0, 349.2, 392.0, 440.0, 523.3, 587.3, 698.5, 587.3, 440.0]
last = {}
for m in doc["marks"]:
    n, at = m["name"], m["time"] if "time" in m else m["at"]
    if n.startswith("note-"):
        _, i, big = n.split("-"); f = TUNE[int(i) % len(TUNE)] * (1 if int(i) < 16 else 2)
        if big == "1":
            p = band(noise(0.55), 300, 2600) * env(0.55, 0.10, 0.25) * np.linspace(0.5, 1.2, int(0.55 * SR)); put(p, at - 0.02, 0.10); put(low(noise(0.6), 180) * env(0.6, 0.1, 0.3), at, 0.35)
            put(bell(f, 2.6, 0.8), at + 0.40, 0.34)
        else: put(bell(f, 1.0, 0.7), at + 0.10, 0.17)
    elif n.startswith("melt-"):
        L = 1.5 if n.endswith("1") else 0.5; x = noise(L); y = np.zeros_like(x)
        for k, hi in enumerate((3200, 1700, 800, 380)): y += band(x, hi * 0.35, hi) * np.exp(-((np.linspace(0, 1, len(x)) - 0.12 - k * 0.22) ** 2) / 0.03) * (0.6 + 0.3 * k)
        put(y * env(L, 0.03, 0.4), at - 0.05, 0.16 if L > 1 else 0.09); put(low(noise(L), 95, 3) * env(L, 0.05, L * 0.6), at, 1.5 if L > 1 else 0.7)
    elif n == "rise":
        x = low(noise(6.5), 140, 3) * env(6.5, 2.6, 2.5); put(x, 0.0, 0.75); put(band(noise(6.5), 3800, 9000) * env(6.5, 0.1, 4.0) * (0.6 + 0.4 * np.sin(t(6.5) * 5)), 0.0, 0.020)
        for k in range(26): q = band(noise(0.09), 1400, 5200) * np.exp(-t(0.09) * 70); put(q, 0.05 + k * 0.17 + 0.05 * rng.random(), (0.05 + 0.03 * rng.random()) * (0.30 if 1 < k < 12 else 0.8)); put(bell(1900 + 600 * rng.random(), 0.12, 0.5), 0.05 + k * 0.17, 0.015)
        put(bell(146.8, 7.0, 0.35) * np.minimum(1, t(7.0 * 1.15) / 2.4), 0.3, 0.16)
    elif n == "whisper":
        L = 3.4; x = noise(L); y = np.zeros_like(x); syl = np.zeros_like(x)
        for s in np.arange(0, L - 0.3, 0.045): i = int((s + 0.03 * rng.random()) * SR); k = int((0.05 + 0.08 * rng.random()) * SR); syl[i : i + k] += np.hanning(k)[: len(syl[i : i + k])] * (0.4 + 0.6 * rng.random())
        for lo, hi, g in ((500, 1000, 0.5), (1400, 2500, 0.9), (3000, 6500, 0.7)): y += band(x, lo, hi) * g
        put(y * syl * env(L, 0.5, 1.6), at + 0.1, 0.045)
    elif n == "flip": put(bell(1240, 0.5, 1.2), at, 0.10); put(band(noise(0.06), 1500, 7000) * np.exp(-t(0.06) * 80), at, 0.22)
    elif n == "cools":
        put(low(noise(3.6), 260) * np.linspace(1, 0, int(3.6 * SR)) ** 2, at, 0.30)
        for k in range(22): put(band(noise(0.02), 2500, 8000) * np.exp(-t(0.02) * 260), at + 0.4 + 3.6 * (k / 22) ** 1.4 + 0.1 * rng.random(), 0.12 * (1 - k / 26))
    elif n == "tone":
        L = 5.0 if at < 150 else 1.65; x = t(L); y = (np.sin(2 * np.pi * 587.3 * x) + 0.35 * np.sin(2 * np.pi * 587.3 * 2 * x) + 0.5 * np.sin(2 * np.pi * 588.6 * x)) * (np.linspace(0, 1, len(x)) ** 0.7 if L > 2 else np.linspace(0, 1, len(x)) ** 2)
        put(y * env(L, 0.15, 1.6 if L > 2 else 0.02), at, 0.045 if L > 2 else 0.075)
    elif n == "anna":
        # The stroke, and then 5 dB of room for the word.
        for x, g in ((bell(293.7, 6.0, 1.0), 0.75), (bell(587.3, 2.6, 0.8), 0.20)):
            k = np.ones(len(x)); a, b, c, d = (int(v * SR) for v in (0.36, 0.52, 1.25, 1.7)); k[a:b] = np.linspace(1, 0.5, b - a); k[b:c] = 0.5; k[c:d] = np.linspace(0.5, 0.85, d - c); k[d:] = 0.85; put(x * k, at, g)
    elif n == "pin": put(band(noise(0.04), 2200, 9000) * np.exp(-t(0.04) * 140), at, 0.16 + 0.08 * rng.random()); put(bell(2300 + 1900 * rng.random(), 0.10, 0.7), at, 0.022)
    elif n == "brake": put(low(noise(0.5), 80, 3) * np.exp(-t(0.5) * 9), at - 0.12, 1.1)
    elif n == "thread":
        L = 4.0; put(band(noise(L), 240, 1500) * np.linspace(0.15, 1, int(L * SR)) ** 1.5 * env(L, 0.6, 0.5), at, 0.075)
    elif n == "links":
        L = 5.2
        for k in range(64): s = L * k / 64; v = np.sin(np.pi * min(1, k / 64 + 0.02)); put(band(noise(0.05), 1500, 6500) * np.exp(-t(0.05) * 95), at + s + 0.03 * rng.random(), 0.05 + 0.11 * v); put(bell(1700 + 900 * rng.random(), 0.12, 0.6), at + s, 0.010 + 0.016 * v)
    elif n == "shut": put(band(noise(0.22), 300, 4200) * np.exp(-t(0.22) * 26), at, 0.75); put(bell(410, 1.3, 1.5), at, 0.22); put(low(noise(0.7), 100, 3) * np.exp(-t(0.7) * 7), at, 2.6); put(band(noise(0.1), 900, 6000) * np.exp(-t(0.1) * 60), at + 0.09, 0.40)
    elif n == "lights": put(low(noise(0.9), 75, 3) * np.exp(-t(0.9) * 5), at, 2.6); put(band(noise(0.08), 300, 2500) * np.exp(-t(0.08) * 60), at, 0.35)
    elif n == "crack":
        put(band(noise(0.5), 180, 5200) * np.exp(-t(0.5) * 9) * (rng.random(int(0.5 * SR)) > 0.4), at, 0.55); put(low(noise(1.8), 70, 3) * np.exp(-t(1.8) * 2.2), at, 3.4)
        for k in range(40): put(band(noise(0.03), 900, 6000) * np.exp(-t(0.03) * 160), at + 0.05 + 1.5 * rng.random() ** 1.6, 0.22 * rng.random())
    elif n == "fill":
        for k in range(120): put(bell(700 + 1500 * rng.random(), 0.5, 0.6), at + 3.2 * (k / 120) ** 0.6, 0.012 + 0.03 * k / 120)
    elif n == "rack": put(band(noise(0.16), 350, 3200) * np.exp(-t(0.16) * 30), at, 0.22); put(bell(820 + 500 * rng.random(), 0.9, 0.7), at + 0.03, 0.06); put(low(noise(0.2), 140) * np.exp(-t(0.2) * 20), at, 0.8)
    elif n == "lit": put(bell(1174.7 * 2 ** (rng.integers(0, 4) / 12 * 2), 2.2, 0.35), at, 0.07)
    elif n == "clank": put(bell(900 + 300 * rng.random(), 0.8, 1.0), at, 0.08); put(band(noise(0.1), 700, 5000) * np.exp(-t(0.1) * 50), at, 0.16)
    elif n == "iron": put(bell(164.8, 2.4, 1.6), at, 0.30); put(low(noise(0.6), 110, 3) * np.exp(-t(0.6) * 8), at, 1.8)
    elif n in ("down", "up"):
        for k in range(16): put(band(noise(0.07), 1300, 5200) * np.exp(-t(0.07) * 75), at + 0.05 + k * 0.085, 0.10); put(bell(2100 + 500 * rng.random(), 0.1, 0.6), at + 0.05 + k * 0.085, 0.02)
        put(low(noise(1.6), 120) * env(1.6, 0.2, 0.8), at, 0.5)
    elif n == "hung": put(band(noise(0.2), 260, 2600) * np.exp(-t(0.2) * 26), at, 0.42); put(low(noise(0.4), 120) * np.exp(-t(0.4) * 12), at, 1.6); put(bell(196.0, 1.8, 0.35), at, 0.10)
    elif n == "stroke":
        # The loudest moment of the film: one bell, and the tower.
        big = bell(146.8, 11.0, 1.15); hum = bell(73.4, 13.0, 0.5)
        # It makes room for the two words that come after it.
        for b in (big, hum): k = np.ones(len(b)); i0, i1, i2, i3 = (int(v * SR) for v in (0.60, 0.95, 2.3, 3.4)); k[i0:i1] = np.linspace(1, 0.30, i1 - i0); k[i1:i2] = 0.30; k[i2:i3] = np.linspace(0.30, 0.75, i3 - i2); k[i3:] = 0.75; b *= k
        put(big, at, 1.55); put(hum, at, 0.95); put(bell(293.7, 2.2, 1.0), at, 0.35)
        x = t(2.6); put(np.sin(2 * np.pi * (46 * x + 22 * (1 - np.exp(-x * 9)) / 9)) * np.exp(-x * 2.4), at, 0.95)
        put(band(noise(0.09), 700, 7000) * np.exp(-t(0.09) * 55), at, 1.1)
        for d, g in ((0.061, 0.30), (0.113, 0.22), (0.187, 0.17), (0.29, 0.12), (0.43, 0.09), (0.61, 0.06)): put(low(big, 1800), at + d, g * 1.2)
        put(band(noise(3.2), 2500, 9000) * np.exp(-t(3.2) * 1.6) * env(3.2, 0.02, 1.0), at + 0.02, 0.05)
    elif n in ("tick", "run"):
        k = last.get("n", 0); last["n"] = k + 1; put(bell([293.7, 146.8, 349.2, 392.0, 440.0, 466.2, 523.3, 587.3, 659.3, 698.5, 784.0, 880.0][k % 12] * 2, 1.3, 0.9), at, 0.15)
# A room: the same sound, later and darker.
wet = np.zeros_like(out)
for d, g in ((0.037, 0.20), (0.071, 0.16), (0.113, 0.13), (0.167, 0.11), (0.239, 0.085), (0.331, 0.065), (0.457, 0.05), (0.62, 0.035), (0.83, 0.025)):
    i = int(d * SR); wet[i:] += out[:-i] * g
out += low(wet, 2600)
peak = np.abs(out).max(); print("peak before", round(float(peak), 2))
out = np.tanh(out * 0.62) * 0.98
wavfile.write(HERE / "assets/fx.wav", SR, (out[: int(doc["duration"] * SR)] * 32000).astype(np.int16))
print("assets/fx.wav", round(doc["duration"], 2), "s,", len(doc["marks"]), "marks")
