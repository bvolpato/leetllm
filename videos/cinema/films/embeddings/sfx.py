#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile"]
# ///
"""The sounds that the catalog does not have: a wet rope under load, sand in the wind, and boards that wade.

The rope: stick and slip, over and over, in the body of the rope.

A rope under a pull does not slide smoothly. The fibres hold, let go, and hold again, some hundreds of times in a
second, and each letting go rings the lay of the rope. This makes that: a train of slips whose rate rises and falls,
each one a short noise burst through three resonances, with the hiss of wet hemp over it. Writes assets/rope.wav.
"""
import pathlib
import numpy as np
import soundfile as sf

SR = 48000
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(5)
n = int(SR * 1.5)
t = np.arange(n) / SR
out = np.zeros(n)
# The pull: it takes the load, holds, and lets go of it.
load = np.minimum(t / 0.10, 1.0) * np.exp(-np.maximum(t - 0.16, 0) / 0.55)
# Slips: more of them while the load grows, and they space out as it settles.
rate = 42 + 150 * load
phase = np.cumsum(rate) / SR
slips = np.flatnonzero(np.diff(np.floor(phase)) > 0)
for i in slips:
    k = rng.uniform(0.35, 1.0) * load[i]
    if k < 0.03:
        continue
    life = int(SR * rng.uniform(0.010, 0.030))
    m = np.arange(life) / SR
    # One slip: noise that rings the three strands of the lay.
    burst = rng.normal(size=life) * np.exp(-m / rng.uniform(0.0016, 0.004))
    ring = sum(np.sin(2 * np.pi * f * rng.uniform(0.95, 1.06) * m) * np.exp(-m / d) * a
               for f, d, a in ((118, 0.045, 1.0), (268, 0.030, 0.55), (611, 0.016, 0.3)))
    piece = (burst * 0.5 + ring * 0.5) * k
    out[i:i + life] += piece[:max(0, min(life, n - i))]
# Wet fibre: a hiss that comes and goes with the load.
hiss = rng.normal(size=n)
hiss = np.convolve(hiss, np.hanning(9) / np.hanning(9).sum(), 'same')
out += hiss * load * 0.035
# The body of a rope has no high air in it.
k = np.hanning(21) / np.hanning(21).sum()
out = np.convolve(out, k, 'same')
out *= np.minimum(t / 0.004, 1.0) * np.minimum((t[-1] - t) / 0.25, 1.0)
out /= np.abs(out).max() + 1e-9
sf.write(here / 'assets/rope.wav', (out * 0.85).astype(np.float32), SR, subtype='PCM_24')
print('assets/rope.wav', round(n / SR, 2), 's,', len(slips), 'slips')


# ---- sand in the wind, for the gust that takes a name off a board. Grains are short and bright, and they come in a
# swell that rises, holds and runs out. Under them is the wind that carries them.
def band(x, lo, hi):
    f = np.fft.rfft(x)
    k = np.fft.rfftfreq(len(x), 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(k, 1)) ** 6) / (1 + (k / hi) ** 6)
    return np.fft.irfft(f, len(x))


def slow(n, hz, seed):
    r = np.random.default_rng(seed)
    pts = r.uniform(0, 1, int(n / SR * hz) + 3)
    return np.interp(np.arange(n) / SR * hz, np.arange(len(pts)), pts)


n = int(SR * 3.6)
t = np.arange(n) / SR
swell = np.clip(t / 1.0, 0, 1) ** 1.6 * np.clip((3.6 - t) / 1.5, 0, 1) ** 1.2
air = band(rng.normal(size=n), 140, 900) * (0.35 + 0.65 * slow(n, 3, 4))
hiss = band(rng.normal(size=n), 2600, 9500) * (0.25 + 0.75 * slow(n, 9, 5) ** 1.5)
grains = np.zeros(n)
for at in rng.uniform(0.25, 3.2, 1500):
    i, m = int(at * SR), int(SR * rng.uniform(0.001, 0.004))
    grains[i:i + m] += rng.normal(size=m) * np.exp(-np.arange(m) / (m * 0.3)) * rng.uniform(0.2, 1.0)
grains = band(grains, 1800, 11000)
gust = swell * (air / air.std() * 0.55 + hiss / hiss.std() * 0.40 + grains / grains.std() * 0.30)
gust /= np.abs(gust).max()
sf.write(here / 'assets/gust.wav', (gust * 0.85).astype(np.float32), SR, subtype='PCM_24')

# ---- dozens of boards that wade: water pushed aside, and hollow wood that works in its irons. It swells and runs out.
n = int(SR * 5.6)
t = np.arange(n) / SR
many = np.clip(t / 1.9, 0, 1) ** 1.2 * np.clip((5.6 - t) / 2.6, 0, 1) ** 1.3
wash = band(rng.normal(size=n), 180, 1500) * (0.3 + 0.7 * slow(n, 5, 8) ** 1.3) + 0.5 * band(rng.normal(size=n), 900, 4200) * slow(n, 12, 9) ** 2
wood = np.zeros(n)
for at in np.sort(rng.beta(2.2, 2.6, 90) * 5.0 + 0.1):
    i, m = int(at * SR), int(SR * 0.22)
    if i + m > n:
        continue
    q, base = np.arange(m) / SR, rng.uniform(120, 260)
    hit = sum(a * np.sin(2 * np.pi * base * k * q) * np.exp(-q / d) for k, a, d in ((1, 1.0, 0.050), (2.43, 0.5, 0.026), (4.1, 0.25, 0.012)))
    hit += rng.normal(size=m) * np.exp(-q / 0.004) * 0.5
    wood[i:i + m] += hit * rng.uniform(0.15, 0.7)
wade = many * (wash / wash.std() * 0.60 + wood / wood.std() * 0.55)
wade /= np.abs(wade).max()
sf.write(here / 'assets/wade.wav', (wade * 0.85).astype(np.float32), SR, subtype='PCM_24')
print('assets/gust.wav 3.6 s, assets/wade.wav 5.6 s')
