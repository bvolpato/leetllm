#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""The plain text of Macbeth that the film puts around a bell, one letter for each byte, and some real weights of the model for the stones.

./macbeth.py <mit full.html> <model.safetensors>
"""
import html, json, re, struct, sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).parent
t = html.unescape(re.sub(r"<[^>]+>", "", Path(sys.argv[1]).read_text("latin1")))
t = re.sub(r"\n\s*\n+", "\n", re.sub(r"[ \t]+", " ", t)).strip()
assert len(t.encode()) == json.loads((HERE / "facts.json").read_text())["size"]["macbeth_bytes"]["mit"] == 100079
(HERE / "macbeth.json").write_text(json.dumps(dict(text=t)))
with open(sys.argv[2], "rb") as f:
    n = struct.unpack("<Q", f.read(8))[0]; head = json.loads(f.read(n))
    h = head["model.layers.0.self_attn.q_proj.weight"]; assert h["dtype"] == "BF16"
    f.seek(8 + n + h["data_offsets"][0]); raw = np.frombuffer(f.read(2 * 4096), np.uint16)
w = np.frombuffer((raw.astype(np.uint32) << 16).tobytes(), np.float32)[:1200]
(HERE / "weights.json").write_text(json.dumps(dict(tensor="model.layers.0.self_attn.q_proj.weight", first=[round(float(x), 4) for x in w])))
print(len(t), w[:5], t.index("the bell invites me"))
