#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.3", "pedalboard", "soundfile"]
# ///
"""Tunes the score to A = 433.83 Hz, so that the whistle of 2,600 Hz is its E. The length stays. Run it one time after `narrated score .`."""
import json, math
from pathlib import Path
import numpy as np, soundfile as sf
from pedalboard import time_stretch
here = Path(__file__).parent; wav = here / "assets/score.wav"
a = json.loads((here / "data/facts.json").read_text())["score_a_hz"]
x, sr = sf.read(wav, dtype="float32")
y = time_stretch(x.T, sr, stretch_factor=1.0, pitch_shift_in_semitones=12 * math.log2(a / 440), high_quality=True).T
y = y[: len(x)]; y = y * min(1.0, 0.97 / float(np.abs(y).max())); y = np.vstack([y, np.zeros((len(x) - len(y), x.shape[1]), np.float32)])
print("A =", a, "Hz,", round(12 * 100 * math.log2(a / 440), 1), "cents; peak", round(float(np.abs(y).max()), 3), "length", len(y) / sr)
sf.write(wav, y, sr, subtype="PCM_16")
