#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy"]
# ///
"""Make the land of the film and every run on it.

1. Train a tiny language model: 4,321 numbers, 48 short sentences, the next word from the three words before it.
2. Cut its loss along two directions through a point of the training. One is the steepest direction there (the first
   eigenvector of the Hessian), the other is an ordinary one. plane.npz holds the two and the lowest point of the plane.
3. Run gradient descent, momentum and Adam on the plane. Each gradient is the true gradient of the model, along the plane.
4. Train all 4,321 numbers from the lowest point of the plane, the hollow of the film.

It writes land.ts and runs.ts. Usage: uv run data/make.py"""
import base64
import json
import math
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
TEXT = (HERE / "sentences.txt").read_text().strip().split("\n")
WORDS = sorted({w for line in TEXT for w in line.split()} | {"."})
V, C, E, H = len(WORDS), 3, 12, 36
IX = {w: i for i, w in enumerate(WORDS)}
X, Y, OWNER = [], [], []
for number, line in enumerate(TEXT):
    row = ["."] * C + line.split() + ["."]
    for i in range(C, len(row)):
        X.append([IX[w] for w in row[i - C:i]])
        Y.append(IX[row[i]])
        OWNER.append(number)
X, Y, OWNER = np.array(X), np.array(Y), np.array(OWNER)
SIZES = [(V, E), (C * E, H), (H,), (H, V), (V,)]
P = sum(int(np.prod(s)) for s in SIZES)


def unpack(w):
    out, o = [], 0
    for s in SIZES:
        n = int(np.prod(s))
        out.append(w[o:o + n].reshape(s))
        o += n
    return out


def logits(w, x):
    em, w1, b1, w2, b2 = unpack(w)
    e = em[x].reshape(len(x), -1)
    h = np.tanh(e @ w1 + b1)
    return e, h, h @ w2 + b2


def loss(w):
    z = logits(w, X)[2]
    z = z - z.max(1, keepdims=True)
    return float((np.log(np.exp(z).sum(1)) - z[np.arange(len(Y)), Y]).mean())


def grad(w, x=X, y=Y):
    _, w1, _, w2, _ = unpack(w)
    n = len(y)
    e, h, z = logits(w, x)
    z = z - z.max(1, keepdims=True)
    p = np.exp(z)
    p /= p.sum(1, keepdims=True)
    value = float(-np.log(p[np.arange(n), y] + 1e-300).mean())
    d = p
    d[np.arange(n), y] -= 1
    d /= n
    g = np.zeros_like(w)
    ge, g1, gb1, g2, gb2 = unpack(g)
    g2 += h.T @ d
    gb2 += d.sum(0)
    dh = (d @ w2.T) * (1 - h * h)
    g1 += e.T @ dh
    gb1 += dh.sum(0)
    np.add.at(ge, x, (dh @ w1.T).reshape(n, C, E))
    return value, g


def say(w, words, count=1):
    row = ["."] * C + words.split()
    for _ in range(count):
        row.append(WORDS[int(logits(w, np.array([[IX[q] for q in row[-C:]]]))[2][0].argmax())])
    return " ".join(row[-count:])


plane = np.load(HERE / "plane.npz")
U, VV, HOLLOW = plane["u"].astype(float), plane["v"].astype(float), plane["p"].astype(float)
at = lambda a, b: HOLLOW + a * U + b * VV


def f(p, base=HOLLOW, batch=None):
    w = base + p[0] * U + p[1] * VV
    value, g = grad(w) if batch is None else grad(w, X[batch], Y[batch])
    return value, np.array([g @ U, g @ VV])


# ── The runs on the plane ───────────────────────────────────────────────────

def descend(p, rate, n, base=HOLLOW):
    p, out = np.array(p, float), []
    for _ in range(n + 1):
        value, g = f(p, base)
        out.append([*p, value, *g])
        p = p - rate * g
    return np.array(out)


def momentum(p, rate, n, beta=0.9):
    p, out, m = np.array(p, float), [], np.zeros(2)
    for _ in range(n + 1):
        value, g = f(p)
        out.append([*p, value, *g])
        m = beta * m + g
        p = p - rate * m
    return np.array(out)


def few(rng, count):
    """All examples of some random sentences."""
    return np.flatnonzero(np.isin(OWNER, rng.choice(len(TEXT), count, replace=False)))


def adam(p, rate, n, base=HOLLOW, b1=0.9, b2=0.999, sentences=0, seed=0):
    p, out, m, s, rng = np.array(p, float), [], np.zeros(2), np.zeros(2), np.random.default_rng(seed)
    rate = rate if callable(rate) else (lambda i, r=rate: r)
    for i in range(1, n + 2):
        value, g = f(p, base)
        if sentences: g = f(p, base, few(rng, sentences))[1]
        m, s = b1 * m + (1 - b1) * g, b2 * s + (1 - b2) * g * g
        step = rate(i) * (m / (1 - b1 ** i)) / (np.sqrt(s / (1 - b2 ** i)) + 1e-8)
        out.append([*p, value, *g, *step])
        p = p - step
    return np.array(out)


def train(w, n, rate, b1=0.9, b2=0.999):
    w, hist, m, s = w.copy(), [w.copy()], np.zeros_like(w), np.zeros_like(w)
    for i in range(1, n + 1):
        _, g = grad(w)
        m, s = b1 * m + (1 - b1) * g, b2 * s + (1 - b2) * g * g
        w = w - rate(i) * (m / (1 - b1 ** i)) / (np.sqrt(s / (1 - b2 ** i)) + 1e-8)
        hist.append(w.copy())
    return np.array(hist)


def grid(base, half, n):
    s = np.linspace(-half, half, n)
    return np.array([[loss(base + a * U + b * VV) for a in s] for b in s])


SX, SZ = 3.2, 4.2  # Metres for one unit of the plane, and for one unit of loss.


def b64(values, kind):
    return base64.b64encode(np.asarray(values, kind).tobytes()).decode()


def pack(name, z):
    lo, hi = float(z.min()), float(z.max())
    return f"export const {name} = {{ n: {z.shape[0]}, lo: {lo!r}, hi: {hi!r}, data: '{b64(np.round((z - lo) / (hi - lo) * 65535), '<u2')}' }}\n"


def table(run, digits=4):
    return "[" + ", ".join("[" + ", ".join(repr(round(float(x), digits)) for x in row) + "]" for row in run) + "]"


if __name__ == "__main__":
    assert P == 4321 and len(TEXT) == 48
    sky = lambda w: say(w, "the sky is")
    cosine = lambda peak, n: (lambda i: peak * 0.5 * (1 + math.cos(math.pi * min(1, i / n))) + 1e-5)
    low = lambda run, k: round(float(run[k, 2]), 2)

    # All numbers, from the hollow. The mountain sinks under the same two directions.
    N = 120
    hist = train(HOLLOW, N, cosine(0.02, N))
    VALLEY = hist[-1]
    curve = [loss(w) for w in hist]
    words = [sky(w) for w in hist]
    assert sky(HOLLOW) == "warm" and sky(VALLEY) == "blue" and curve[-1] < 0.72
    g = grad(HOLLOW)[1]
    down = int((np.abs(g) > 1e-12).sum())

    # The walk down to the ravine, with steps that a person can take.
    walk = descend([9.0, -47.0], 0.42, 400)
    # A step that is too long, and one that is too short.
    leap = descend([-2.0, -34.0], 12.5, 6)
    assert leap[0, 2] < leap[1, 2] < leap[2, 2] < leap[3, 2] and leap[1, 0] > leap[0, 0] > leap[2, 0] and leap[3, 0] > 5
    creep = descend([9.0, -47.0], 0.01, 1000)
    # The ravine.
    START = [2.0, -36.0]
    past = lambda run: int(np.argmax(run[:, 1] > -5))
    zig = descend(START, 1.8, 240)
    zig = zig[:past(zig) + 1]
    roll = momentum(START, 0.5, 140)
    # Adam takes over where the crossing is at its worst.
    TRAP = 44
    own = adam(zig[TRAP, :2], 0.9, 60)
    walked = float(np.hypot(*np.diff(zig[:, :2], axis=0).T).sum() * SX)
    direct = float(np.hypot(*(zig[-1, :2] - zig[0, :2])) * SX)
    flips = int((np.diff(zig[:, 0])[1:] * np.diff(zig[:, 0])[:-1] < 0).sum())
    assert sky(at(*START)) == "bird" and sky(at(*walk[0, :2])) == "apple" and sky(at(*leap[0, :2])) == "bird"

    # The last steps: on the plane through the valley. Each slope is a guess from three random sentences.
    NEAR, RATE, FEW, SEED = [1.0, -2.8], 0.5, 3, int(next((x.split("=")[1] for x in __import__("sys").argv if x.startswith("seed=")), 14))
    hold = lambda peak, n0, n1: (lambda i: peak if i <= n0 else peak * 0.5 * (1 + math.cos(math.pi * min(1, (i - n0) / n1))) + 1e-5)
    fixed = adam(NEAR, RATE, 150, VALLEY, sentences=FEW, seed=SEED)
    shrink = adam(NEAR, hold(RATE, 8, 40), 50, VALLEY, sentences=FEW, seed=SEED)
    # Without the guess, a fixed rate comes to rest: the dance is from the guess.
    exact = adam(NEAR, RATE, 400, VALLEY)
    assert np.hypot(*(exact[-1, :2] - exact[-40, :2])) * SX < 0.05
    # Is this seed a lucky one? Count the seeds where the schedule ends lower than the steps that stay long.
    trials = [(adam(NEAR, RATE, 150, VALLEY, sentences=FEW, seed=k)[40:, 2].mean(), adam(NEAR, hold(RATE, 8, 40), 50, VALLEY, sentences=FEW, seed=k)[-1, 2]) for k in range(16)]
    wins = sum(b < a for a, b in trials)
    print("schedule against a fixed step: mean loss", np.mean(trials, 0).round(3), "lower for", wins, "of 16 seeds")
    assert wins >= 12
    # The slope at one place near the bottom, from three sentences at a time, and from all of them.
    spot, pick = np.array([0.06, -1.2]), np.random.default_rng(5)
    guesses = np.array([f(spot, VALLEY, few(pick, FEW))[1] for _ in range(14)] + [f(spot, VALLEY)[1]])
    rest = lambda run, k: float(np.hypot(*(run[k:, :2] - run[k:, :2].mean(0)).T).mean() * SX)

    report = {
        "numbers": P, "sentences": len(TEXT), "examples": len(Y), "start": round(float(zig[0, 2]), 2), "hollow": round(loss(HOLLOW), 2), "valley": round(curve[-1], 2),
        "gdSteps": len(zig) - 1, "gdFlips": flips, "gdWalked": round(walked), "gdDirect": round(direct), "momentumSteps": past(roll), "trap": TRAP, "adamSteps": past(own), "gdStepsFromTrap": len(zig) - 1 - TRAP, "gdStep": [round(float(abs(x)) * SX, 2) for x in zig[TRAP + 1, :2] - zig[TRAP, :2]], "adamStep": [round(float(np.abs(own[6:16, 5 + k]).mean()) * SX, 2) for k in (0, 1)],
        "leap": [low(leap, k) for k in range(5)], "leapMetres": [round(float(np.hypot(*(leap[k + 1, :2] - leap[k, :2])) * SX), 1) for k in range(4)],
        "creepMetres": round(float(np.hypot(*(creep[-1, :2] - creep[0, :2])) * SX), 2), "downDirections": down, "guessSentences": FEW, "scheduleWins": [int(wins), 16], "guessAt": [round(float(x) * SX, 2) for x in spot], "fixedDance": round(rest(fixed, 40), 2), "shrinkDance": round(rest(shrink, 46), 3), "shift": [round(float((VALLEY - HOLLOW) @ U) * SX, 2), round(float((VALLEY - HOLLOW) @ VV) * SX, 2)],
    }
    print(json.dumps(report, indent=1))
    print([(t, round(curve[t], 2), words[t]) for t in (0, 1, 2, 3, 5, 8, 12, 16, 20, 30, 60, 120)])
    print("fixed", (fixed[:60, :2] * SX).round(1).tolist())
    print("shrink", (shrink[:, :2] * SX).round(1).tolist(), (np.hypot(*np.diff(shrink[:, :2], axis=0).T) * SX).round(2).tolist())
    print("walk", len(walk), walk[[0, 10, 20, 40, 60, 80, 120, 200], :3].round(1).tolist(), "strides m", (np.hypot(*np.diff(walk[:, :2], axis=0).T)[[0, 10, 30, 50, 70, 100]] * SX).round(2).tolist())

    # Each number of the model on its way: how far it still is from its last value, as a byte, for 61 moments.
    left = np.abs(hist[::2] - VALLEY)
    left /= left.max(0) + 1e-12
    move = np.abs(hist[-1] - hist[0])
    runs = ["// Made by make.py. Each row of a run: a, b, loss, and the slope along a and b. Adam has its step too.\n", f"export const REPORT = {json.dumps(report)} as const\n"]
    for name, run in {"WALK": walk, "LEAP": leap, "CREEP": creep[::10], "ZIG": zig, "ROLL": roll, "OWN": own, "FIXED": fixed, "SHRINK": shrink, "GUESSES": guesses}.items():
        runs.append(f"export const {name}: readonly (readonly number[])[] = {table(run)}\n")
    runs.append(f"export const CURVE: readonly number[] = {[round(c, 4) for c in curve]}\nexport const WORDS: readonly string[] = {json.dumps(words)}\n")
    runs.append(f"export const LEFT = {{ frames: {left.shape[0]}, count: {P}, data: '{b64(np.round(left * 255), np.uint8)}' }}\n")
    (HERE / "runs.ts").write_text("".join(runs))

    if not (HERE / "land.ts").exists() or "--land" in __import__("sys").argv:
        near = grid(HOLLOW, 100, 401)
        near2 = grid(VALLEY - ((VALLEY - HOLLOW) @ U) * U - ((VALLEY - HOLLOW) @ VV) * VV, 100, 201)
        # Other planes through the hollow, for the other mountains: each has two directions of its own.
        rng, planes = np.random.default_rng(11), []
        for k in range(10):
            a, b = rng.normal(size=P), rng.normal(size=P)
            a = a / np.linalg.norm(a) * (0.9 if k % 3 else 0.5) + U * (0.45 if k % 3 else 0.85)
            a /= np.linalg.norm(a)
            b -= a * (a @ b)
            b /= np.linalg.norm(b)
            s = np.linspace(-90, 90, 49)
            planes.append(np.array([[loss(HOLLOW + x * a + y * b) for x in s] for y in s]))
            print("plane", k, planes[-1].min().round(2), planes[-1].max().round(1), "at 45 units:", [round(float(planes[-1][j, i]), 1) for j, i in ((24, 36), (36, 24), (24, 12), (12, 24))])
        planes = np.array(planes)
        others = f"export const OTHERS = {{ n: 49, count: {len(planes)}, half: 90, lo: {float(planes.min())!r}, hi: {float(planes.max())!r}, data: '{b64(np.round((planes - planes.min()) / (planes.max() - planes.min()) * 65535), '<u2')}' }}\n"
        (HERE / "land.ts").write_text("// Made by make.py. The loss on the plane: rows along b, columns along a, from -half to half.\n" + pack("NEAR", near) + pack("NEAR_AFTER", near2) + others + "export const HALF = { near: 100 }\n")
        print("land", near.min(), near.max())
