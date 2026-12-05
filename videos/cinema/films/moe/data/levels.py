#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.2", "soundfile", "pyloudnorm"]
# ///
"""One step of the levels of the music: reads the stems of the mix (stills/) and timing.json, and moves audio/levels.json so that the bed is `target` LU under the voice (BS.1770, stereo) in each take in which music plays."""
import json, sys, warnings
from pathlib import Path
import numpy as np, soundfile as sf, pyloudnorm as pl
warnings.filterwarnings("ignore")
F = Path(__file__).parent.parent; T = json.loads((F / "timing.json").read_text()); target = float(sys.argv[1]) if len(sys.argv) > 1 else 10.0
v, sr = sf.read(F / "stills/voice-only.wav", always_2d=True); b, _ = sf.read(F / "stills/bed-only.wav", always_2d=True); m = pl.Meter(sr)
p = F / "audio/levels.json"; L = json.loads(p.read_text()) if p.exists() else {}
x = T["intro"] + T["lead"]; rows = []
for s in T["scenes"]:
    for i, bt in enumerate(s["beats"]):
        a, z = int(x * sr), int((x + bt["duration"]) * sr); lv, lb = m.integrated_loudness(v[a:z]), m.integrated_loudness(b[a:z]); k = f"{s['id']}-{i}"
        if np.isfinite(lb) and lb > -58 and s["id"] != "tear" or (np.isfinite(lb) and lb > -45):
            under = lv - lb; rows.append((k, round(under, 1))); L[k] = float(np.clip(L.get(k, 0.0) + (under - target) * 0.9, -14, 26))
        x += bt["duration"] + bt["hold"]
    x += T["gap"]
p.write_text(json.dumps(L, indent=1)); print(" ".join(f"{k}:{u}" for k, u in rows)); u = [r[1] for r in rows]; print("median", np.median(u), "min", min(u), "max", max(u))
