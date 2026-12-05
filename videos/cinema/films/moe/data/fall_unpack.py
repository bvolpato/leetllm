#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""fall.lzma to fall.json, which the film reads. The small form has the steps from frame to frame, with the low and the high bytes apart."""
import base64, json, lzma
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
b = lzma.decompress((HERE / "fall.lzma").read_bytes()); n = int.from_bytes(b[:4], "little"); d = json.loads(b[4:4 + n]); b = b[4 + n:]; half = len(b) // 2
low, high = np.frombuffer(b[:half], np.uint8).astype(np.uint16), np.frombuffer(b[half:], np.uint8).astype(np.uint16)
q = (low | high << 8).view(np.int16).reshape(7, -1).T.astype(np.int64)
for a, e, o in zip(d["start"], d["end"], d["offset"]): q[o:o + e - a + 1] = np.cumsum(q[o:o + e - a + 1], axis=0)
# A step can be larger than 16 bits: it wraps, and the sum wraps back.
d["data"] = base64.b64encode(((q + 32768) % 65536 - 32768).astype("<i2").tobytes()).decode()
(HERE / "fall.json").write_text(json.dumps(d))
print("fall.json", len(d["pipe"]), "pipes")
