#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Geometry only, no learning. The first judge sits at (0, 0). The second walks along the shore of the bay to
the place of the run `far`, (300, 200). For each place of her: the water that looks like a finish to both, and the
shortest way of a boat to it. Writes walk.json."""
import json, os, numpy as np
GATE = np.array([[-30., 420.], [30., 420.]]); START = np.array([70., 40.])
gx, gy = np.meshgrid(np.arange(-200, 260.1, .5), np.arange(5, 520.1, .5)); W = np.stack([gx, gy], -1)
def between(e, p):
    a, b, q = GATE[0] - e, GATE[1] - e, p - e
    cr = lambda u, v: u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
    s = np.sign(cr(b, a)); return (s * cr(b, q) > 0) & (s * cr(q, a) > 0)
def shore(u):
    """Along the bay: a quarter of an ellipse from the pier to her place in the run."""
    t = u * np.pi / 2; return np.array([300 * np.sin(t), 200 * (1 - np.cos(t))])
one = between(np.zeros(2), W); rows = []
for u in (0, .005, .01, .02, .04, .07, .1, .15, .2, .3, .4, .5, .6, .7, .8, .9, 1):
    e = shore(u); both = one & between(e, W) & (gy <= 470)
    d = np.linalg.norm(W - START, axis=-1); d = np.where(both, d, 1e9); i = np.unravel_index(d.argmin(), d.shape)
    walked = float(sum(np.linalg.norm(shore(a) - shore(b)) for a, b in zip(np.linspace(0, u, 60)[1:], np.linspace(0, u, 60)[:-1])))
    rows.append(dict(walked=round(walked, 1), at=[round(float(v), 1) for v in e], sail=round(float(d[i]), 1), nearest=[float(W[i][0]), float(W[i][1])], water=round(float(both.sum() * .25))))
    print(rows[-1])
json.dump(rows, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'walk.json'), 'w'), indent=1)
