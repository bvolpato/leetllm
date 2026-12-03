#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy==2.2.6"]
# ///
"""The canyon: the loss of a model with two weights on two real eruptions. Writes canyon.json (numbers) and walks.json (each step of each run).

Model: wait = weight 1 x minutes + weight 2. Data: lines 1 and 2 of R's `faithful` (faithful.csv, 272 eruptions). Asked: line 3, never used in training.
Loss: the average of each miss times itself. All runs start at (0, 0). float64, no chance anywhere.
"Arrived at step n": from step n on, both predictions stay within one minute of the real wait (checked to step 20,000, or 60,000 for the rate 0.001)."""
import csv, json
from pathlib import Path
import numpy as np
H = Path(__file__).parent
R = [(float(r["eruptions"]), float(r["waiting"])) for r in csv.DictReader(open(H / "faithful.csv"))]
assert len(R) == 272
X, Y = np.array([a for a, _ in R]), np.array([b for _, b in R])
x, y, asked, real = X[:2], Y[:2], X[2], Y[2]
miss = lambda w: w[0] * x + w[1] - y
loss = lambda w: float((miss(w) ** 2).mean())
slope = lambda w: np.array([2 * (miss(w) * x).mean(), 2 * miss(w).mean()])
METERS = 40   # a loss of 40 is one meter of height, and one unit of a weight is 10 meters (our choice)

def plain(lr): return lambda w, s, n: (w - lr * slope(w), None)
def momentum(lr, keep):
    def f(w, move, n):
        move = -lr * slope(w) + (0 if move is None else keep * move)
        return w + move, move
    return f
def adam(lr, b1=0.9, b2=0.999, eps=1e-8):
    def f(w, s, n):
        m, v = (np.zeros(2), np.zeros(2)) if s is None else s
        g = slope(w); m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g
        return w - lr * (m / (1 - b1 ** n)) / (np.sqrt(v / (1 - b2 ** n)) + eps), (m, v)
    return f
def walk(f, steps):
    w, s, out = np.zeros(2), None, [np.zeros(2)]
    for n in range(1, steps + 1): w, s = f(w, s, n); out.append(w)
    return np.array(out)
def arrived(f, steps=20000):
    P = walk(f, steps); far = np.where(~(np.abs(P[:, :1] * x + P[:, 1:] - y).max(1) <= 1))[0]
    return int(far[-1]) + 1 if far[-1] < steps else None
YEAR = 60 * 24 * 365.2425
def row(w):
    q = float(w[0] * asked + w[1])
    return {"weights": [float(w[0]), float(w[1])], "predictions": [float(p) for p in miss(w) + y], "misses": [float(e) for e in miss(w)], "loss": loss(w), "slopes": [float(g) for g in slope(w)], "asked, minutes": q, "asked, years": q / YEAR, "height, m": loss(w) / METERS}

z = np.zeros(2)
best = np.array([(y[0] - y[1]) / (x[0] - x[1]), 0.0]); best[1] = y[0] - best[0] * x[0]
H2 = 2 * np.array([[np.mean(x * x), x.mean()], [x.mean(), 1]]); curve, axis = np.linalg.eigh(H2)
walks = {"plain 0.05": walk(plain(0.05), 600), "plain 0.1": walk(plain(0.1), 300), "plain 0.2": walk(plain(0.2), 15), "plain 0.001": walk(plain(0.001), 600), "momentum 0.05, keep 0.8": walk(momentum(0.05, 0.8), 300), "momentum 0.1, keep 0.3": walk(momentum(0.1, 0.3), 300), "adam 4": walk(adam(4), 300)}
q, jumps = walks["plain 0.05"][1], []
for _ in range(5): jumps.append(q); q = q - 0.2 * slope(q)
walks["plain 0.2 from the first landing of 0.05"] = np.array(jumps)
across = axis[:, 1] * np.sign(axis[0, 1])
rates = [round(0.1 + 0.0005 * i, 4) for i in range(22)]
A = np.c_[X, np.ones_like(X)]; all272 = np.linalg.lstsq(A, Y, rcond=None)[0]
rest = np.abs(best[0] * X[2:] + best[1] - Y[2:]); trained = walks["plain 0.05"][-1]; rest600 = np.abs(trained[0] * X[2:] + trained[1] - Y[2:]); mean600 = float(rest600.mean())
first_over = next(round(0.1 + 0.0001 * i, 4) for i in range(300) if loss(walk(plain(0.1 + 0.0001 * i), 4000)[-1]) > loss(z))
out = {
    "eruptions": {"1": R[0], "2": R[1], "3 (asked)": R[2], "list": len(R)},
    "start": row(z),
    "on paper": {"miss x minutes": [float(v) for v in miss(z) * x], "sum, slope of weight 1": float((miss(z) * x).sum()), "sum of misses, slope of weight 2": float(miss(z).sum()), "misses times themselves": [float(v) for v in miss(z) ** 2], "average": loss(z)},
    "a hundredth larger": {"weight 1": {"loss": loss(np.array([0.01, 0])), "falls by": loss(z) - loss(np.array([0.01, 0]))}, "weight 2": {"loss": loss(np.array([0, 0.01])), "falls by": loss(z) - loss(np.array([0, 0.01]))}},
    "first step 0.05": {"move": [float(v) for v in -0.05 * slope(z)], **row(walks["plain 0.05"][1]), "misses times themselves": [float(v) for v in miss(walks["plain 0.05"][1]) ** 2], "share of the loss that is gone": 1 - loss(walks["plain 0.05"][1]) / loss(z)},
    "lowest place": row(best),
    "steps": {k: {str(n): row(P[n]) for n in (0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 13, 14, 46, 50, 100, 119, 239, 600) if n < len(P)} for k, P in walks.items()},
    "arrived": {"plain": {str(r): arrived(plain(r), 60000 if r < 0.01 else 20000) for r in (0.001, 0.01, 0.05, 0.1, 0.107, 0.11)}, "momentum 0.05": {str(k): arrived(momentum(0.05, k)) for k in (0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95)}, "momentum 0.1": {str(k): arrived(momentum(0.1, k)) for k in (0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7)}, "adam": {str(r): arrived(adam(r)) for r in (1, 2, 3, 4, 5, 6, 8, 10)}},
    "best plain rate of 0.1 to 0.1105 in steps of 0.0005": min((n, r) for r in rates if (n := arrived(plain(r)))),
    "limit of the learning rate": float(2 / curve[1]), "first rate (steps of 0.0001) that ends higher than the start": first_over,
    "curvature": {"along": float(curve[0]), "across": float(curve[1]), "times": float(curve[1] / curve[0]), "limit for the floor alone": float(2 / curve[0]), "direction of the floor (east, north)": [float(v) for v in -axis[:, 0] * np.sign(axis[1, 0]) * -1]},
    "floor": {"enters at step 3": row(walks["plain 0.05"][3]), "distance to the lowest place, units": float(np.linalg.norm(walks["plain 0.05"][3] - best)), "fall, m": loss(walks["plain 0.05"][3]) / METERS},
    "the 270 others": {"within 10 minutes, lowest place": int((rest <= 10).sum()), "within 10 minutes, after 600 steps": int((rest600 <= 10).sum()), "of": len(rest), "average miss": float(rest.mean()), "average miss, after 600 steps": mean600},
    "all 272": {"weights": [float(v) for v in all272], "loss": float(((A @ all272 - Y) ** 2).mean()), "within 10": int((np.abs(A @ all272 - Y) <= 10).sum())},
    "across (signed distance to the floor line, m, minus is the west wall)": {k: [round(float(v), 1) for v in ((P[:20] - best) @ across) * 10] for k, P in walks.items() if k in ("plain 0.05", "plain 0.1", "momentum 0.1, keep 0.3")},
    "step 2 at 0.1, weight 1": {"new": float(-0.1 * slope(walks["plain 0.1"][1])[0]), "30 percent of step 1": 0.3 * 38.16, "across, m": {"new": float(-0.1 * slope(walks["plain 0.1"][1]) @ across * 10), "old": float(0.3 * (walks["plain 0.1"][1] @ across) * 10)}},
    "scale": {"meters for one unit of a weight": 10, "loss for one meter of height": METERS},
}
o = out["steps"]
assert abs(out["on paper"]["sum, slope of weight 1"] + 381.6) < 1e-9 and out["on paper"]["sum of misses, slope of weight 2"] == -133 and loss(z) == 4578.5
assert np.allclose(slope(z), [-381.6, -133]) and np.allclose(walks["plain 0.05"][1], [19.08, 6.65])
assert round(o["plain 0.2"]["13"]["asked, years"]) == 38 and round(o["plain 0.2"]["14"]["asked, years"]) == -98
assert round(o["plain 0.05"]["600"]["asked, minutes"]) == 75 and real == 74
assert out["arrived"]["plain"]["0.05"] == 239 and out["arrived"]["momentum 0.05"]["0.8"] == 46 and out["arrived"]["plain"]["0.1"] == 119 and out["arrived"]["plain"]["0.001"] == 11959
assert out["arrived"]["momentum 0.1"]["0.3"] == 83
assert all(v < 239 for v in out["arrived"]["momentum 0.05"].values())
(H / "canyon.json").write_text(json.dumps(out, indent=1)); (H / "walks.json").write_text(json.dumps({k: [[round(float(a), 6), round(float(b), 6), float("%.8g" % loss(np.array([a, b])))] for a, b in P] for k, P in walks.items()}))
print(json.dumps({k: out[k] for k in ("a hundredth larger", "arrived", "best plain rate of 0.1 to 0.1105 in steps of 0.0005", "limit of the learning rate", "first rate (steps of 0.0001) that ends higher than the start", "curvature", "floor", "the 270 others")}, indent=1))
