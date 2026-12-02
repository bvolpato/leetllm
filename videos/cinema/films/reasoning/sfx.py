#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy<2.3", "scipy"]
# ///
"""The sounds of the road: snow, boots, a finger, a plank, wind. All is made here, no sample is read."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000; OUT = Path(__file__).parent / "assets/sfx"; OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(258)
def band(x, lo, hi, n=2): return sosfilt(butter(n, [lo, hi], "band", fs=SR, output="sos"), x)
def low(x, f, n=2): return sosfilt(butter(n, f, "low", fs=SR, output="sos"), x)
def high(x, f, n=2): return sosfilt(butter(n, f, "high", fs=SR, output="sos"), x)
def T(s): return np.arange(int(SR * s)) / SR
def noise(s): return rng.standard_normal(int(SR * s))
def save(name, x, peak=0.8):
    x = x - x.mean(); n = min(len(x) // 6, 1600); x[-n:] *= np.linspace(1, 0, n); x[:48] *= np.linspace(0, 1, 48)
    wavfile.write(OUT / f"{name}.wav", SR, (x / np.abs(x).max() * peak * 32767).astype(np.int16))
def grains(s, rate, env, f0=900, f1=6000, size=0.004):
    """Crystals that break: many small clicks with a color."""
    t = T(s); x = np.zeros_like(t)
    for at in rng.uniform(0, s, int(rate * s)):
        e = env(at)
        if e <= 0.01: continue
        i = int(at * SR); n = min(len(t) - i, int(SR * size * 6))
        if n < 8: continue
        u = np.arange(n) / SR; x[i:i + n] += e * rng.uniform(.2, 1) ** 2 * np.exp(-u / (size * rng.uniform(.4, 1.4))) * np.sin(2 * np.pi * rng.uniform(f0, f1) * u + rng.uniform(0, 6.3))
    return x
def bump(a, b): return lambda t: np.sin(np.pi * np.clip((t - a) / (b - a), 0, 1)) if np.isscalar(t) else np.sin(np.pi * np.clip((t - a) / (b - a), 0, 1))
def crunch(s=0.42, deep=1.0):
    """A boot in slush: the heel, then the sole."""
    t = T(s); g = grains(s, 2600, lambda a: np.exp(-a * 14) * (1 - np.exp(-a * 160)) + 0.7 * np.exp(-max(0, a - 0.14) * 18) * (a > 0.12), 500, 4200)
    body = low(noise(s), 260) * (np.exp(-t * 26) + 0.6 * np.exp(-np.clip(t - 0.14, 0, None) * 30) * (t > 0.14)) * 3.0 * deep
    wet = band(noise(s), 1200, 3200) * np.exp(-np.clip(t - 0.10, 0, None) * 18) * (t > 0.08) * 0.25
    return g * 1.6 + body + wet
for k in range(3): save(f"step-{k}", crunch(0.42, 0.7 + 0.2 * k), 0.6)
# The line walks: boots with one beat, near and far. 0.502 s is half of a walk at 1.36 m in a second.
def line(s):
    n = int(SR * s); x = np.zeros((n,)); period = 1.3653 / 2 / 1.36
    for i in range(int(s / period)):
        for k, (g, d) in enumerate(((1, 0.0), (.5, 0.016), (.3, 0.034), (.2, .055))):
            c = crunch(0.42, .9) * g * rng.uniform(.75, 1.05); c = low(c, 5200 / (1 + k)); at = int((i * period + d + rng.uniform(0, .012)) * SR)
            m = min(len(c), n - at)
            if m > 0: x[at:at + m] += c[:m]
    return x
save("line", line(16), 0.55)
def finger(s=0.6, f0=1400, f1=6500):
    t = T(s); e = bump(0.02, s - 0.05)
    g = grains(s, 5200, lambda a: e(a) * (0.7 + 0.3 * np.sin(a * 60)), f0, f1, 0.0028)
    rub = band(noise(s), 900, 4200) * e(t) * (0.6 + 0.4 * low(rng.standard_normal(len(t)), 22) * 8) * 0.10
    return g + rub + low(noise(s), 180) * e(t) * 0.5
save("finger", finger(0.55), 0.55); save("cut", finger(1.2, 1000, 5200), 0.7); save("tap", finger(0.16, 1800, 6000), 0.4); save("dot", finger(0.14, 900, 3600) + low(noise(.14), 200) * np.exp(-T(.14) * 50) * 2, 0.45)
save("check", np.concatenate([finger(0.16, 1500, 5000), finger(0.32, 2200, 7200)]), 0.6)
def rub(s):
    t = T(s); p = 0.19; e = 0.35 + 0.65 * np.abs(np.sin(np.pi * t / p))
    wool = band(noise(s), 500, 3000) * e * 0.5
    return wool + grains(s, 3000, lambda a: 0.35 + 0.65 * abs(np.sin(np.pi * a / p)), 700, 4200) * 1.1
save("rub", rub(2.4), 0.6)
save("run", np.concatenate([finger(0.09, 1500, 6000), np.zeros(int(.02 * SR)), finger(0.08, 1800, 6500), np.zeros(int(.03 * SR)), finger(0.09, 1300, 5600)]), 0.42)
# The probe: steel sections that slide, and a click.
t = T(0.9); ring = sum(a * np.sin(2 * np.pi * f * t * (1 + 0.004 * np.sin(2 * np.pi * 7 * t))) for f, a in ((1830, .4), (2740, .3), (4120, .22), (6350, .12)))
save("probe", ring * bump(0.02, 0.85)(t) * (0.5 + 0.5 * low(noise(0.9), 40) * 10) * 0.5 + grains(0.9, 1500, bump(0.1, 0.9), 2500, 8000) * 0.7, 0.5)
t = T(0.5); save("click", sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * t) for f, a, d in ((1210, 1, 30), (2630, .7, 22), (3870, .5, 18), (6900, .3, 30))) + high(noise(.5), 2000) * np.exp(-t * 300), 0.6)
# The boot of the giant.
t = T(3.2); thud = np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t * 16)) / SR) * np.exp(-t * 3.2) * 2.4 + low(noise(3.2), 110) * np.exp(-t * 5) * 5
fall = grains(3.2, 5200, lambda a: max(0, np.exp(-(a - 0.25) * 1.7)) * (a > 0.18), 400, 3600, 0.006) * 1.5 + band(noise(3.2), 300, 2400) * np.where(t > .15, np.exp(-(t - .15) * 1.9), 0) * .55
save("boot", thud + fall, 0.95)
t = T(0.8); knock = sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * t) for f, a, d in ((138, 1.2, 14), (275, .9, 18), (520, .5, 26), (910, .3, 40))) + low(noise(.8), 900) * np.exp(-t * 60) * 1.5
save("mallet", knock + grains(0.8, 1800, lambda a: np.exp(-a * 9), 700, 4000) * .8, 0.9)
t = T(1.1); sq = np.sin(2 * np.pi * np.cumsum(240 + 220 * t + 30 * low(noise(1.1), 30) * 20) / SR) * bump(0.05, .75)(t) * .25
save("pull", band(sq, 200, 2400) + grains(1.1, 3200, lambda a: bump(0.02, .9)(a), 500, 3600) * .9 + low(noise(1.1), 220) * bump(0.1, .8)(t) * 1.2, 0.7)
t = T(0.45); save("hood", band(noise(.45), 500, 2600) * bump(0.0, .34)(t) * (0.6 + .4 * np.sin(2 * np.pi * 13 * t)) , 0.5)
# Wind.
def wind(s, f=420, deep=.5):
    t = T(s); sw = 0.6 + 0.4 * np.sin(2 * np.pi * t / 7.3 + 1) * np.sin(2 * np.pi * t / 3.1)
    x = band(noise(s), 140, 900) * sw + band(noise(s), f, f * 1.25, 1) * (.5 + .5 * np.sin(2 * np.pi * t / 4.7)) * deep + high(noise(s), 3500) * .05 * sw
    k = int(.5 * SR); x[:k] = x[:k] * np.linspace(0, 1, k) + x[-k:] * np.linspace(1, 0, k); return x[:-k]
save("wind", wind(20.5), 0.4)
t = T(4.2); save("gust", band(noise(4.2), 160, 1400) * bump(0.0, 4.1)(t) ** 1.4 + high(noise(4.2), 2400) * bump(.4, 3.4)(t) ** 2 * .35 + grains(4.2, 1800, bump(.3, 3.6), 1500, 7000) * .25, 0.75)
t = T(2.4); save("go", band(noise(2.4), 160, 1100) * (1 - np.exp(-t * 4)) * np.exp(-t * .5) + grains(2.4, 1600, lambda a: np.exp(-a * 2.2), 2500, 9000) * .5, 0.5)
# The hit on the last 8: a slab of old snow that settles, all along the road.
t = T(4.5); whump = np.sin(2 * np.pi * np.cumsum(27 + 78 * np.exp(-t * 11)) / SR) * np.exp(-t * 1.5) * 2.8 + low(noise(4.5), 90) * np.exp(-t * 2.6) * 6
run = grains(4.5, 5000, lambda a: np.exp(-a * 2.0) * (1 - np.exp(-a * 90)), 300, 2600, .007) * 2.0 + band(noise(4.5), 200, 1600) * np.exp(-t * 2.4) * 1.0
snap = high(noise(4.5), 700) * np.exp(-t * 75) * 2.2
tone = sum(a * np.exp(-t * 1.1) * (1 - np.exp(-t * 90)) * np.sin(2 * np.pi * f * t) for f, a in ((73.42, .9), (110, .5), (146.83, .5), (220, .3), (293.66, .16)))
save("hit", whump + run + snap + tone * .8, 0.99)
t = T(2.2); save("right", sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * t) for f, a, d in ((146.83, 1, 5), (293.66, .4, 7), (440, .16, 10))) + np.pad(crunch(0.42, 1.1), (0, len(t) - int(.42 * SR))) * .9, 0.5)
t = T(5.5); save("down", np.sin(2 * np.pi * 36.7 * t) * bump(0, 5.4)(t) + .5 * np.sin(2 * np.pi * 73.4 * t) * bump(.2, 5)(t) + .2 * np.sin(2 * np.pi * 110 * t) * bump(.6, 4.6)(t), 0.6)
t = T(0.5); save("rule", sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * t) for f, a, d in ((640, 1, 38), (1420, .6, 45), (2300, .3, 60))) + grains(.5, 900, lambda a: np.exp(-a * 12), 900, 5000) * .5, 0.45)
save("slab", finger(0.22, 600, 3600), 0.4)
