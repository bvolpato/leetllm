#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "numpy<2.2"]
# ///
"""Train both eight-pixel models in a new directory."""
import sys
from pathlib import Path

import numpy as np
import torch

from tiny import distinct, train

dest = Path(sys.argv[1])
dest.mkdir()
r = np.random.default_rng(0)
base = np.concatenate([distinct(1000, "cat", r), distinct(1000, "hat", r)])
for name, extra in [("A", 0), ("C2000", 2000)]:
    data = np.concatenate([np.repeat(base[:1], extra, axis=0), base])
    labels = [0] * (1000 + extra) + [1] * 1000
    model = train(data, labels, steps=30000, seed=0, h=128)
    with (dest / f"{name}-128-30000.pt").open("xb") as f:
        torch.save(model.state_dict(), f)
