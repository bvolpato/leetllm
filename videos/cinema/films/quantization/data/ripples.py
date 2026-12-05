#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy", "soundfile", "scipy"]
# ///
"""The sound that moves the cloth. For each take of the film (audio/) and each copy (data/voice/), at 60 moments of a second:
how loud it is (slow, as lips move), how bright it is (wide lips for "ee", round ones for "oo"), and 48 samples of the sound
itself over 10 ms, from a peak on, as a scope holds a wave still. In ripples.json as bytes: env and wide 0 to 255, wave -127 to
127, env and wave of the loudest 1 in 1,000 of all takes."""
import base64, json
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
HERE = Path(__file__).parent; RATE, N, SPAN = 60, 48, 0.010
takes = {f.stem.rsplit("-", 1)[0]: f for f in sorted((HERE.parent / "audio").glob("*.wav"))}
takes |= {"copy-" + f.stem: f for f in sorted((HERE / "voice").glob("*.wav")) if not f.stem.startswith("take")}
ref = np.quantile(np.abs(np.concatenate([sf.read(f)[0] for k, f in takes.items() if not k.startswith("copy-")])), 0.999)
out = {"rate": RATE, "samples": N, "span": SPAN, "sounds": {}}
for k, f in takes.items():
    a, sr = sf.read(f); a = a / ref; n = int(np.ceil(len(a) / sr * RATE)) + 1
    low = sosfiltfilt(butter(2, 900, fs=sr, output="sos"), np.pad(a, sr // 10))
    smooth = sosfiltfilt(butter(2, 13, fs=sr, output="sos"), np.pad(np.abs(a), sr // 10))
    pad = np.pad(a, sr // 10); env, wave, wide = [], [], []
    power = lambda lo, hi: np.maximum(sosfiltfilt(butter(2, 10, fs=sr, output="sos"), sosfiltfilt(butter(2, [lo, hi], "band", fs=sr, output="sos"), pad) ** 2), 1e-9)
    bright = np.log10(power(1500, 3400) / power(180, 900))
    for i in range(n):
        c = int(i / RATE * sr) + sr // 10
        env.append(np.clip(smooth[min(c, len(smooth) - 1)] / 0.36, 0, 1))
        wide.append(np.clip((bright[min(c, len(bright) - 1)] + 2.0) / 1.8, 0, 1))
        w = low[c - 180:c + 180]; p = c - 180 + int(np.argmax(w)) if len(w) else c
        at = p + np.arange(N) * SPAN * sr / N
        wave.append(np.clip(np.interp(at, np.arange(len(pad)), pad), -1, 1))
    b = lambda x, t: base64.b64encode(np.round(np.array(x)).astype(t).tobytes()).decode()
    out["sounds"][k] = {"frames": n, "seconds": round(len(a) / sr, 3), "env": b(np.array(env) * 255, np.uint8), "wide": b(np.array(wide) * 255, np.uint8), "wave": b(np.array(wave) * 127, np.int8)}
    print(k, n, f"{max(env):.2f}", flush=True)
(HERE / "ripples.json").write_text(json.dumps(out))
