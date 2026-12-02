#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["numpy", "scipy", "soundfile"]
# ///
"""Make the sounds of the film from noise and sines, at the times of timing.json.

assets/sfx.wav (mono) has boots, stones, leaps, the iron lantern, and the ground. assets/wind.wav (stereo) has the wind,
and it is added to assets/composed.wav (the score that `vizmatic narrated score` made) as assets/score.wav.

Usage: sfx.py"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt

ROOT, RATE = Path(__file__).parent, 48000
rng = np.random.default_rng(1964)
timing = json.loads((ROOT / "timing.json").read_text())
plain = lambda w: re.sub(r"[^\w]", "", w).lower()
BEATS, now = {}, timing["lead"]
for scene in timing["scenes"]:
    now = scene.get("start", now)
    for k, beat in enumerate(scene["beats"]):
        BEATS[scene["id"], k] = (now, beat)
        now += beat["duration"] + beat["hold"]
    now += timing["gap"]
TOTAL = now + timing["tail"]


def at(scene, beat, word=None, nth=0, edge="start"):
    start, take = BEATS[scene, beat]
    if word is None:
        return start + (take["duration"] if edge == "end" else 0)
    return start + [w for w in take["words"] if plain(w["text"]) == plain(word)][nth][edge]


N = int((TOTAL + 1) * RATE)
OUT = np.zeros(N, dtype=np.float32)


def put(t, x, gain=1.0):
    a = int(t * RATE)
    if a < 0: x, a = x[-a:], 0
    n = min(len(x), N - a)
    if n > 0: OUT[a:a + n] += (x[:n] * gain).astype(np.float32)


def band(x, lo, hi, order=2):
    if lo and hi: sos = butter(order, [lo, min(hi, RATE * 0.49)], "bandpass", fs=RATE, output="sos")
    elif hi: sos = butter(order, hi, "lowpass", fs=RATE, output="sos")
    else: sos = butter(order, lo, "highpass", fs=RATE, output="sos")
    return sosfilt(sos, x)


def env(n, attack, decay, power=1.0):
    t = np.arange(n) / RATE
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-np.maximum(0, t - attack) / decay) ** power


noise = lambda sec: rng.standard_normal(int(sec * RATE))


def crunch(size=1.0):
    """A boot in snow: many small grains that break, and the weight under them."""
    n = int(0.42 * RATE)
    grains = np.zeros(n)
    for _ in range(int(90 * size)):
        a = int(min(0.99, rng.beta(1.6, 3.2)) * n * 0.8)
        g = int(rng.uniform(0.002, 0.009) * RATE)
        if a + g < n: grains[a:a + g] += rng.standard_normal(g) * np.hanning(g) * rng.uniform(0.2, 1.0)
    body = band(noise(0.42), 60, 260) * env(n, 0.012, 0.07) * 1.6
    x = band(grains, 700, 6500) * 0.9 + band(grains, 250, 900) * 0.8 + body * size
    return x / np.abs(x).max()


def thump(deep=60.0, snow=1.0, long=0.5):
    n = int((long + 0.6) * RATE)
    t = np.arange(n) / RATE
    low = np.sin(2 * np.pi * (deep * t + deep * 0.9 * 0.06 * (1 - np.exp(-t / 0.06)))) * np.exp(-t / (long * 0.32)) * np.minimum(1, t / 0.004)
    x = low * 1.0 + band(noise(long + 0.6), 150, 1800) * env(n, 0.003, 0.06) * 0.55 + band(noise(long + 0.6), 900, 7000) * env(n, 0.01, long * 0.45) * 0.28 * snow
    return x / np.abs(x).max()


def whoosh(sec, lo=250, hi=2600, peak=0.5):
    n = int(sec * RATE)
    t = np.arange(n) / n
    x = noise(sec)
    e = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6)
    c = lo + (hi - lo) * e
    # A filter that moves: short blocks with their own cut.
    out, size = np.zeros(n), 1024
    w = np.hanning(size)
    for a in range(0, n - size, size // 2):
        f = c[a + size // 2]
        out[a:a + size] += band(x[a:a + size], f * 0.45, f * 1.5, 1) * w
    out = out * e
    return out / (np.abs(out).max() + 1e-9)


def knock(f=420, long=0.12):
    n = int((long + 0.1) * RATE)
    t = np.arange(n) / RATE
    x = sum(np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) * np.exp(-t / (long / (1 + i * 0.7))) / (1 + i) for i, k in enumerate((1, 1.63, 2.41, 3.2)))
    x = x * np.minimum(1, t / 0.001) + band(noise(long + 0.1), 600, 5000) * env(n, 0.001, 0.02) * 0.8
    return x / np.abs(x).max()


def rolling_stone(sec, speed):
    """Knocks and gravel that come faster as `speed` (0 to 1 over the time) grows."""
    out = np.zeros(int((sec + 0.4) * RATE))
    t = 0.0
    while t < sec:
        v = speed(t / sec)
        k = knock(rng.uniform(240, 620) * (0.8 + 0.4 * v), rng.uniform(0.03, 0.08)) * (0.25 + 0.75 * v) * rng.uniform(0.35, 1)
        a = int(t * RATE)
        out[a:a + len(k)][:] += k[:len(out[a:a + len(k)])]
        t += rng.uniform(0.6, 1.3) * (0.17 - 0.11 * v)
    gravel = band(noise(sec + 0.4), 300, 2600) * np.interp(np.arange(len(out)) / RATE, np.linspace(0, sec, 50), [speed(u) for u in np.linspace(0, 1, 50)], right=0) * 0.12
    out = out * 0.5 + gravel
    return out / np.abs(out).max()


def rolling_iron(sec, speed, swing):
    """A round iron cage on hard snow: a rumble with the beat of its bars, and a ring."""
    n = int(sec * RATE)
    t = np.arange(n) / RATE
    v = np.interp(t / sec, np.linspace(0, 1, 60), [speed(u) for u in np.linspace(0, 1, 60)])
    phase = np.cumsum(v * 16 / RATE) * 2 * np.pi          # The bars that touch the ground.
    bars = np.maximum(0, np.sin(phase)) ** 6
    pan = 0.75 + 0.25 * np.sin(2 * np.pi * np.interp(t, *swing)) if swing else 1
    base = band(noise(sec), 70, 420) * (0.35 + 0.65 * bars) * v ** 1.1 * 1.5
    hiss = band(noise(sec), 1400, 6000) * v ** 1.6 * 0.22 * (0.5 + 0.5 * bars)
    ring = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * a for f, a in ((811, 0.5), (1327, 0.35), (2213, 0.22), (3391, 0.12)))
    ring = ring * gaussian_filter1d(bars * (rng.standard_normal(n) > 1.5), 260) * v * 2.2
    x = (base + hiss + ring * 0.5) * pan
    x *= np.minimum(1, t / 0.2) * np.minimum(1, (sec - t) / 0.35)
    return x / np.abs(x).max()


def bell(f, long=1.6, parts=((1, 1), (2.0, 0.5), (2.98, 0.3), (4.2, 0.18), (5.4, 0.1))):
    n = int(long * 2.2 * RATE)
    t = np.arange(n) / RATE
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (long / (0.7 + 0.5 * k))) for k, a in parts) * np.minimum(1, t / 0.003)
    return x / np.abs(x).max()


def flare(sec=0.9, f=180):
    """A flame that catches."""
    n = int(sec * RATE)
    t = np.arange(n) / RATE
    x = band(noise(sec), 120, 1400) * np.minimum(1, t / 0.05) * np.exp(-t / 0.22) + np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12) * 0.4 + band(noise(sec), 2500, 9000) * np.exp(-t / 0.06) * 0.3
    return x / np.abs(x).max()


def shimmer(sec):
    """Thousands of lamps: high bells that come faster and faster, in D major."""
    out = np.zeros(int((sec + 1.5) * RATE))
    scale = [587.33, 739.99, 880, 1174.66, 1479.98, 1760, 2349.3, 2959.96, 3520]
    t = 0.0
    while t < sec:
        u = t / sec
        x = bell(rng.choice(scale[: 4 + int(5 * u)]), 0.35) * rng.uniform(0.2, 1) * (0.35 + 0.65 * u)
        a = int(t * RATE)
        out[a:a + len(x)] += x[:len(out[a:a + len(x)])]
        t += rng.uniform(0.4, 1.4) * (0.16 - 0.135 * u)
    return out / np.abs(out).max()


def rumble(sec):
    n = int(sec * RATE)
    t = np.arange(n) / n
    x = band(noise(sec), 28, 110) * np.sin(np.pi * t) ** 0.7 + band(noise(sec), 110, 500) * np.sin(np.pi * t) * 0.16
    for _ in range(26):
        a, k = int(rng.uniform(0.08, 0.8) * n), knock(rng.uniform(120, 300), 0.06) * rng.uniform(0.02, 0.1)
        x[a:a + len(k)] += k[:len(x[a:a + len(k)])]
    return x / np.abs(x).max()


# ── The hook ────────────────────────────────────────────────────────────────
fall = at("hook", 0, "mountain") - 0.38
put(fall - 0.42, crunch(1.1), 0.24)
put(fall - 0.42, band(noise(0.55), 900, 5200) * env(int(0.55 * RATE), 0.35, 0.1) * 0.5, 0.16)
for k in range(9): put(fall - 0.1 + k * 0.075 + rng.uniform(0, 0.03), knock(rng.uniform(300, 900), 0.05), 0.16 * np.exp(-k * 0.28))
put(fall - 0.02, knock(210, 0.14), 0.34)
put(fall + 0.1, whoosh(1.2, 120, 900, 0.15), 0.1)
put(fall + 0.6, crunch(1), 0.2); put(fall + 1.08, crunch(0.9), 0.16)
feel = at("hook", 1, "feeling")
put(feel + 0.1, crunch(0.6), 0.14); put(feel + 0.62, crunch(1), 0.24)
# ── The stakes ──────────────────────────────────────────────────────────────
put(at("stakes", 0) - 0.5, whoosh(2.6, 90, 700, 0.35), 0.22)
w = at("stakes", 1)
put(w - 0.05, whoosh(0.75, 400, 3600, 0.75), 0.07); put(w + 0.3, whoosh(0.85, 500, 4200, 0.8), 0.08); put(w + 1.15, bell(440, 0.5), 0.05)
put(at("stakes", 1, "high") - 0.1, whoosh(1.2, 300, 1800, 0.9), 0.1); put(at("stakes", 1, "high") + 1.05, thump(52, 0.1, 0.5), 0.16)
ap = at("stakes", 3, "Apple")
# The wrong note comes after the word, so that it does not cover it.
put(ap + 0.46, bell(369.99, 1.1), 0.1); put(ap + 0.46, bell(391.99, 1.0), 0.085)
# ── The slope ───────────────────────────────────────────────────────────────
put(at("slope", 0, "stone") + 0.1, knock(330, 0.1), 0.16); put(at("slope", 0, "stone") + 0.12, crunch(0.5), 0.12)
rolls = at("slope", 1, "It") - 0.1
put(rolls, rolling_stone(2.3, lambda u: min(1, u * 1.25) * (1 if u < 0.75 else (1 - u) * 4)), 0.22)
put(at("slope", 1, "which") - 0.1, whoosh(0.9, 300, 2600, 0.8), 0.07)
for k in range(3): put(at("slope", 3, "step", k) + 0.1, crunch(1.1), 0.36); put(at("slope", 3, "step", k) + 0.88, crunch(0.8), 0.16)
# ── The stride ──────────────────────────────────────────────────────────────
en = at("stride", 0, "enormous")
put(en - 0.2, whoosh(0.85, 250, 3200, 0.75), 0.16)
lift, land = at("stride", 1, "fly") - 0.15, at("stride", 1, "land") + 0.1
put(lift - 0.05, crunch(1), 0.22); put(lift, whoosh(land - lift, 160, 1500, 0.55), 0.2); put(land, thump(62, 1, 0.5), 0.42)
longer, h1, h2 = at("stride", 2, "longer"), at("stride", 2, "higher", 0), at("stride", 2, "higher", 1)
put(longer - 0.2, crunch(1), 0.2); put(longer - 0.15, whoosh(h1 + 0.2 - longer, 160, 1900, 0.6), 0.24); put(h1 + 0.05, thump(54, 1, 0.7), 0.55)
put(h1 + 0.42, whoosh(max(0.6, h2 + 0.1 - h1 - 0.42), 180, 2500, 0.65), 0.3); put(h2 + 0.1, thump(44, 1, 1.1), 0.8)
tiny = at("stride", 3)
for k in range(22): put(tiny + 0.1 + k * 0.28, crunch(0.35), 0.06)
put(at("stride", 4, "Too", 0) - 0.4, whoosh(1.2, 250, 2800, 0.8), 0.12); put(at("stride", 4, "Too", 1) - 0.3, whoosh(0.5, 2600, 300, 0.3), 0.07)
# ── The ravine ──────────────────────────────────────────────────────────────
r0 = at("ravine", 0)
for k in (0.55, 1.1, 1.62, 2.12, 2.6): put(r0 + k, thump(80, 0.8, 0.3), 0.2); put(r0 + k, crunch(0.8), 0.14)
c = [at("ravine", 2, "cross", k) + 0.18 for k in range(3)]
for k in range(7): c.append(c[-1] + max(0.36, 0.78 - k * 0.11))
for k, t in enumerate(c[:8]): put(t - 0.44, whoosh(0.42, 200, 1300, 0.6), 0.1); put(t, thump(74, 0.9, 0.32), 0.34); put(t, crunch(0.9), 0.2)
walk = at("ravine", 3)
put(walk - 0.6, np.concatenate([band(noise(0.028), 900, 5000) * np.hanning(int(0.028 * RATE)) for _ in range(120)]), 0.05)
goes = at("ravine", 4, "go") + 0.35
put(at("ravine", 4) + 0.1, knock(780, 0.2), 0.1); put(goes, bell(1180, 0.4, ((1, 1), (1.41, 0.6), (2.3, 0.4), (3.1, 0.2))), 0.07)
third = at("ravine", 6)
put(goes + 0.15, rolling_iron(third - goes, lambda u: min(1, 0.12 + u * 2.2) * (1 if u < 0.6 else 1 - 0.35 * (u - 0.6) / 0.4), ([0, third - goes], [0, (third - goes) * 0.45])), 0.2)
put(third - 0.1, whoosh(2.2, 200, 1500, 0.6), 0.1)
idea, adam = at("ravine", 7), at("ravine", 8)
put(idea + 0.1, whoosh(0.8, 300, 2400, 0.7), 0.07)
put(at("ravine", 8, "short") - 0.12, bell(1174.66, 0.5), 0.07); put(at("ravine", 8, "short") - 0.3, whoosh(0.6, 2400, 400, 0.3), 0.06)
put(at("ravine", 8, "long") - 0.1, bell(293.66, 1.2), 0.1); put(at("ravine", 8, "long") - 0.1, whoosh(0.7, 300, 1700, 0.8), 0.08)
n0 = adam + 5.3
for k in range(1, 13): put(n0 + k * 0.4, thump(78, 0.8, 0.3), 0.2 if k < 12 else 0.12); put(n0 + k * 0.4, crunch(0.8), 0.14); put(n0 + k * 0.4 - 0.3, whoosh(0.3, 200, 1000, 0.6), 0.05)
# ── The turn ────────────────────────────────────────────────────────────────
push = at("turn", 0, "Push")
# turn.ts computes the two pushes and asserts these two times.
BACK = (1.733, 1.683)
for k in range(2):
    t = push - 0.24 + sum(BACK[:k])
    put(t, knock(300 - 20 * k, 0.1), 0.2); put(t + 0.04, rolling_stone(BACK[k] - 0.1, lambda u: abs(np.cos(np.pi * u)) ** 0.8 * 0.8), 0.11)
every = at("turn", 0, "Every")
for k in range(7): put(every + k * 0.16, bell(293.66 * 2 ** ([0, 2, 3, 5, 7, 8, 10][k] / 12), 0.5), 0.04)
put(at("turn", 2, "Warm") + 0.44, bell(349.23, 1.4), 0.09)
lit, drop = at("turn", 5, "lantern") - 0.05, at("turn", 5, edge="end")
HIT = drop + 2.5                                          # turn.ts has the same number: the first picture over the fog.
put(at("turn", 4, "directions") - 0.4, whoosh(0.6, 300, 2000, 0.8), 0.06); put(at("turn", 4, "directions") + 0.1, whoosh(0.6, 300, 2200, 0.8), 0.06)
put(lit, flare(), 0.26); put(lit + 0.25, flare(0.8, 210), 0.14); put(lit + 0.42, flare(0.8, 240), 0.12)
for k in range(7): put(drop + 0.35 + k * 0.14, flare(0.5, 170 + 20 * k), 0.05)
# The hit: a drum of the sea, and thousands of lamps.
put(HIT - 0.01, thump(38, 0.2, 1.9), 0.62); put(HIT, shimmer(3.6), 0.11); put(HIT, whoosh(4.2, 70, 900, 0.12), 0.16)
for k in range(40): put(HIT + 3.6 * (k / 40) ** 0.7, flare(0.6, 150 + rng.uniform(0, 160)), 0.07 * np.exp(-k * 0.06))
never = at("turn", 6, "almost")
put(never - 0.5, band(rumble(3.4), None, 78, 4), 0.2); put(never + 0.1, whoosh(1.5, 90, 420, 0.4), 0.1); put(never + 1.42, thump(50, 0.6, 0.6), 0.26); put(never + 1.5, rolling_stone(1.2, lambda u: 1 - u), 0.08)
# ── The landing ─────────────────────────────────────────────────────────────
t0 = at("landing", 0)
for k in range(9):
    for j, d in enumerate((0, 0.11, 0.33, 0.21, 0.4)): put(t0 - 1.2 + k * 0.68 + d, crunch(0.7), (0.2 if j == 0 else 0.075) if t0 - 1.2 + k * 0.68 < at("landing", 0, "But") - 0.1 else 0.0)
guess, dance, sched = at("landing", 0, "is"), at("landing", 0, "With"), at("landing", 0, "schedule")
for k in range(int((dance - guess) / 0.36)): put(guess + k * 0.36, whoosh(0.3, 400, 2400, 0.6), 0.05); put(guess + k * 0.36 + 0.12, crunch(0.3), 0.06)
for k in range(9):
    if dance < dance - 0.95 + k * 0.46 < at("landing", 0, "around") + 0.3: put(dance - 0.95 + k * 0.46, crunch(1), 0.22)
for k in range(9): put(sched + 1.9 * (k / 9) ** 0.75, crunch(1 - k * 0.08), 0.15 * (1 - k * 0.1))
put(at("landing", 0, "rest") + 0.1, bell(440, 1.2), 0.07)
put(at("landing", 2, "Blue") - 0.04, bell(587.33, 1.8), 0.13); put(at("landing", 2, "Blue") - 0.04, bell(880, 1.5), 0.09)
step = at("landing", 3, "next") + 0.36
put(step, crunch(1.2), 0.42); put(step, thump(70, 1, 0.25), 0.14)
put(at("landing", 3, "down") - 0.06, rolling_stone(3.0, lambda u: min(1, u * 1.8) * (1 if u < 0.7 else (1 - u) / 0.3)), 0.2)
put(at("landing", 3, "only") + 0.45, crunch(0.9), 0.12); put(step + 0.95, crunch(0.9), 0.18)

OUT = np.tanh(OUT * 1.1) / 1.1
sf.write(ROOT / "assets/sfx.wav", OUT[: int(TOTAL * RATE)], RATE, subtype="PCM_24")

# ── The wind ────────────────────────────────────────────────────────────────
LEVEL = [(0, 1.0), (at("stakes", 0), 1.0), (at("slope", 0), 0.75), (at("stride", 1), 1.0), (at("ravine", 0), 0.6), (at("turn", 0), 0.45), (at("turn", 3), 0.12), (at("turn", 4), 0.2), (drop, 0.12), (drop + 1.0, 0.1), (HIT - 0.9, 0.0), (HIT - 0.02, 0.0), (HIT + 0.05, 1.0), (at("turn", 6), 0.7), (never, 0.4), (t0, 0.5), (at("landing", 1), 0.35), (at("landing", 2), 0.5), (TOTAL - 3.2, 0.45), (TOTAL, 0)]
n = int(TOTAL * RATE)
level = np.interp(np.arange(n) / RATE, [a for a, _ in LEVEL], [b for _, b in LEVEL])
wind = []
for side in range(2):
    slow = lambda sec, seed: gaussian_filter1d(np.random.default_rng(seed).standard_normal(int(TOTAL * 20) + 40), sec * 20)
    up = lambda x: np.interp(np.arange(n) / RATE, np.arange(len(x)) / 20, x / (np.abs(x).max() + 1e-9))
    g1, g2 = 0.6 + 0.4 * up(slow(1.6, 5 + side)), 0.5 + 0.5 * up(slow(0.9, 25 + side))
    base = band(rng.standard_normal(n), 60, 420) * g1
    howl = band(rng.standard_normal(n), 420, 900) * g2 ** 2 * 0.5
    air2 = band(rng.standard_normal(n), 1500, 6000) * g1 * g2 * 0.14
    wind.append((base + howl + air2) * level)
wind = np.stack(wind, 1)
wind = wind / np.abs(wind).max()
score, _ = sf.read(ROOT / "assets/composed.wav")
m = min(len(score), n)
mixed = score[:m].copy()
# The great section starts with the last word. Its first beat goes to the first picture over the fog, with silence before it.
a, h, e = int(drop * RATE), int(HIT * RATE), int(at("turn", 6) * RATE) - int(0.12 * RATE)
tail = mixed[a - int(0.3 * RATE):a].copy()
great = mixed[a - int(0.02 * RATE):a - int(0.02 * RATE) + (e - h) + int(0.5 * RATE)].copy()
mixed[a - int(0.3 * RATE):h + int(0.4 * RATE)] = 0
f = int(0.3 * RATE)
mixed[a - f:a] = tail * np.linspace(1, 0, f)[:, None] ** 2
start = h - int(0.02 * RATE)
fade = np.ones(len(great)); k = int(0.5 * RATE); fade[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 2
old = mixed[start:start + len(great)].copy()
keep = np.ones(len(great)); keep[:len(great) - k] = 0; keep[-k:] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
mixed[start:start + len(great)] = great * fade[:, None] * 1.35 + old * keep[:, None]
mixed += wind[:m] * 0.16
peak = np.abs(mixed).max()
mixed = np.where(np.abs(mixed) > 0.8, np.sign(mixed) * (0.8 + 0.14 * np.tanh((np.abs(mixed) - 0.8) / 0.14)), mixed)
sf.write(ROOT / "assets/score.wav", mixed, RATE, subtype="PCM_24")
print(f"sfx: {TOTAL:.2f} s, peak {np.abs(OUT).max():.2f}; score with wind: peak {min(peak, 0.94):.2f}")
