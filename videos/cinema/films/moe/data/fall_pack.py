#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""fall.npz of a new run of fall.py to fall.json: the frames in which each pipe moves, as whole numbers of 16 bits in base64."""
import base64, json
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
z = np.load(HERE / "fall.npz"); q, mv = z["q"], z["moving"]
F, N, _ = q.shape
# The first frame that differs from the start, and the last frame that moves more than 1 mm.
start, end = [], []
for j in range(N):
    w = np.where(np.abs(np.diff(q[:, j], axis=0)).max(1) > 0.0012)[0]
    start.append(int(w[0]) if len(w) else F - 1); end.append(int(w[-1]) + 1 if len(w) else F - 1)
parts, offs, o = [], [], 0
for j in range(N):
    a = q[start[j]:end[j] + 1, j].copy(); a[:, :3] *= 1000; a[:, 3:] *= 32000
    b = np.clip(np.round(a), -32767, 32767).astype("<i2"); parts.append(b.tobytes()); offs.append(o); o += len(b)
(HERE / "fall.json").write_text(json.dumps({"made_by": "data/fall.py", "fps": 30, "frames": F, "pipe": mv.tolist(), "start": start, "end": end, "offset": offs, "data": base64.b64encode(b"".join(parts)).decode()}))
