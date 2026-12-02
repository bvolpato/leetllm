#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "soundfile"]
# ///
"""The bell of the film: a small brass bell, made of its own tones. Writes assets/bell.wav."""
import os, numpy as np, soundfile as sf
SR = 48000; here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(7)
t = np.arange(int(SR * 2.6)) / SR; f0 = 784.0; out = np.zeros_like(t)
for ratio, level, life in [(0.5, .30, 1.6), (1.0, .55, 1.1), (1.183, .42, .9), (1.506, .22, .7), (2.0, .75, .85), (2.514, .30, .5), (2.662, .22, .42), (3.011, .34, .36), (4.166, .24, .22), (5.433, .18, .14), (6.796, .12, .09), (8.215, .08, .06)]:
    for detune in (-.0007, .0009): out += .5 * level * np.sin(2 * np.pi * f0 * ratio * (1 + detune) * t + rng.uniform(0, 6)) * np.exp(-t / life)
strike = rng.normal(size=t.size) * np.exp(-t / .004) * .5
out = (out + np.convolve(strike, np.ones(3) / 3, 'same')) * np.minimum(t / .0012, 1) * np.minimum((t[-1] - t) / .4, 1)
sf.write(os.path.join(here, 'assets/bell.wav'), (out / np.abs(out).max() * .8).astype(np.float32), SR, subtype='PCM_24'); print('assets/bell.wav')
