#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy<2.3", "soundfile", "scipy"]
# ///
"""The true peak of narration.wav is -1.5 dBFS after this. Run it after `narrated mix`.

The limiter of the mix leaves three hard blows up to 0.3 dB over that level. Each gets a dip of its gain of 12 ms."""
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

PATH, CEILING = Path(__file__).with_name('narration.wav'), 10 ** (-1.51 / 20)
x, rate = sf.read(PATH, always_2d=True)
reach = int(0.006 * rate)
window = 0.5 + 0.5 * np.cos(np.linspace(-np.pi, np.pi, 2 * reach + 1))
for turn in range(40):
    worst, over = 0.0, []
    for a in range(0, len(x), rate):
        start = max(0, a - 64)
        loud = np.abs(resample_poly(x[start:a + rate + 64], 4, 1, axis=0)).max(1)
        k = int(loud.argmax())
        if loud[k] > CEILING:
            over.append((start + k // 4, loud[k]))
    if not over:
        break
    for at, peak in over:
        gain = np.ones(len(x[max(0, at - reach):at + reach + 1]))
        gain -= (1 - CEILING / peak * 0.999) * window[max(0, reach - at):][:len(gain)]
        x[max(0, at - reach):at + reach + 1] *= gain[:, None]
        print(f'{at / rate:.3f} s: {20 * np.log10(peak):.2f} dB')
sf.write(PATH, x, rate, subtype='PCM_24')
