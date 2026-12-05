#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.2.6"]
# ///
# Writes lib/cells.json: the first 1,600 slopes of GPT-2 (data/slopes.npz), as whole numbers from -9 to 9 (the size to the power 0.35, so that small ones can be seen).
import json
from pathlib import Path
import numpy as np
F = Path(__file__).resolve().parent.parent
g = np.load(F / "data" / "slopes.npz")["first"][:1600]
m = np.quantile(np.abs(g), 0.98)
v = np.sign(g) * np.minimum(1, np.abs(g) / m) ** 0.35 * 9
(F / "lib" / "cells.json").write_text(json.dumps([int(round(float(x))) for x in v], separators=(",", ":")))
print(len(v), float(m))
