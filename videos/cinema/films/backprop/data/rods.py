#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["numpy<2.2", "scipy<1.16"]
# ///
"""A small machine of rods, beads and cords, pulled by its bell. Is the push on each bead the gradient?

The machine is made of elastic cords, so nobody has to know the chain rule: the cords find their own rest.
Row 1: 4 rods that the question holds at their lean, 3 cords. Each cord turns a rod of row 2 over a curved plate (a cam).
Row 2: 3 rods, 1 cord, 1 bell. 15 beads, held by fingers that feel the push.

  height of a bead   = its place on the rod x the lean of the rod (lean = the slope, tan of the angle)
  travel of a cord   = the sum of the heights of its beads (Kelvin's tide machine adds like this)
  push on a bead     = tension of its cord x lean of its rod, along the rod

1. Pull the bell with force 1, let the cords come to rest, and read the push on each of the 15 beads.
2. Compare with what nudging says: move one bead a hair, ask again, see how far the bell hammer moved.
Stiffer cords, smaller difference: the push IS the nudge, for all beads at the same time.
Writes rods.json.
"""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import root

rng = np.random.default_rng(5)
lean = np.array([1.1, 0.35, 0.0, -0.6])          # four rods, the third one is level
W, V = rng.uniform(-1, 1, (3, 4)), rng.uniform(-1, 1, 3)
cam = lambda u: np.tanh(u) + 0.15 * u
cam_slope = lambda u, e=1e-6: (cam(u + e) - cam(u - e)) / (2 * e)   # what a surveyor would measure on the plate
bell = lambda W, V: float(V @ cam(W @ lean))


def rest(K):
    """Where everything stops. Unknown: the travel of the three cords at their cams, and the bell hammer y."""
    def forces(z):
        u, y = z[:3], z[3]
        first = K * (u - W @ lean)               # tension of each cord of row 1
        last = K * (y - V @ cam(u))              # tension of the cord of the bell
        return np.r_[first - last * V * cam_slope(u), last - 1.0]
    z = root(forces, np.r_[W @ lean, bell(W, V)], tol=1e-14).x
    u, y = z[:3], z[3]
    first, last = K * (u - W @ lean), K * (y - V @ cam(u))
    return np.r_[np.outer(first, lean).ravel(), last * cam(u)]


def nudges(h=1e-6):
    out = []
    for M, name in ((W, "W"), (V, "V")):
        for i in np.ndindex(M.shape):
            a, b = W.copy(), V.copy()
            t = a if name == "W" else b
            t[i] += h; up = bell(a, b); t[i] -= 2 * h; down = bell(a, b)
            out.append((up - down) / (2 * h))
    return np.array(out)


n = nudges()
rows = []
for K in (1e2, 1e3, 1e4, 1e5):
    p = rest(K)
    rows.append({"stiffness": K, "largestDifference": float(np.abs(p - n).max())})
assert rows[-1]["largestDifference"] < 1e-4 and all(a["largestDifference"] > b["largestDifference"] for a, b in zip(rows, rows[1:]))
level = p[[2, 6, 10]]
assert np.allclose(level, 0)                      # a level rod: its three beads feel nothing along the rod
out = {"lean": lean.tolist(), "places": {"row1": W.round(4).tolist(), "row2": V.round(4).tolist()}, "pushOnBeads": p.round(5).tolist(), "nudges": n.round(5).tolist(),
       "beadsOnTheLevelRod": level.round(6).tolist(), "stiffer": rows, "forwardRunsForNudges": 2 * len(n), "pullsForPushes": 1}
(Path(__file__).parent / "rods.json").write_text(json.dumps(out, indent=1))
print(json.dumps(rows), "max push", float(np.abs(p).max()))
