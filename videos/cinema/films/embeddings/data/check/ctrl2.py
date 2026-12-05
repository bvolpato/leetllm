#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "numba"]
# ///
"""Step 3. Why is Plymouth at sea? Change the cause and look.

The world of read.py is held still: no other word moves. A word gets a new random place and reads only its own sentences again,
by the rule of read.py (neighbours pull, random words push). Read.py keeps the place of each word and throws the second list of
numbers (the words as neighbours) away, so that list is learned again first, from 40 million words, with the places held still.

    again   60 cities of one home read their sentences again: is the rule the same?
    small   the same, with 350 sentences only: how much error comes from a small number of sentences?
    split   the sentences of Plymouth in articles that say Massachusetts more often than Devon or England, and the others
    merge   pairs of cities with one home, one in North America and one in Europe: both get one name
    share   one pair, with 0, 10, ... 100 percent of the sentences from America
"""
import json, pathlib, time
import numpy as np, numba as nb

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
WIN, NEG, SUB, T, N = 8, 5, 3e-5, 2, 198_000_000
nb.set_num_threads(T)


@nb.njit(fastmath=True, parallel=True)
def outputs(tok, keep, table, A, Bm, lo, hi, lr0, lr1, seed):
    n, D = hi - lo, A.shape[1]
    for t in nb.prange(T):
        a, b = lo + n * t // T, lo + n * (t + 1) // T
        r = np.uint64(seed * 7919 + t * 104729 + 99)
        mul, inc = np.uint64(6364136223846793005), np.uint64(1442695040888963407)
        buf = np.empty(1024, np.int64)
        i = a
        while i < b:
            m = 0
            lr = lr0 + (lr1 - lr0) * (i - a) / max(1, b - a)
            while i < b and m < 1024:
                w = tok[i]
                i += 1
                if w == -2:
                    break
                if w < 0:
                    continue
                r = r * mul + inc
                if np.float64(r >> np.uint64(33)) / 2147483648.0 < keep[w]:
                    buf[m] = w
                    m += 1
            for p in range(m):
                c = buf[p]
                r = r * mul + inc
                s = 1 + np.int64((r >> np.uint64(33)) % np.uint64(WIN))
                for q in range(max(0, p - s), min(m, p + s + 1)):
                    if q == p:
                        continue
                    o = buf[q]
                    for k in range(NEG + 1):
                        if k == 0:
                            x, lab = c, np.float32(1)
                        else:
                            r = r * mul + inc
                            x, lab = np.int64(table[(r >> np.uint64(33)) % np.uint64(len(table))]), np.float32(0)
                            if x == c:
                                continue
                        f = np.float32(0)
                        for d in range(D):
                            f += A[o, d] * Bm[x, d]
                        f = min(max(f, np.float32(-8)), np.float32(8))
                        e = np.float32((lab - 1 / (1 + np.exp(-f))) * lr)
                        for d in range(D):
                            Bm[x, d] += e * A[o, d]


@nb.njit(fastmath=True)
def learn(ctx, off, order, table, Bm, v, epochs, lr0, seed):
    """one word alone. ctx[off[i]:off[i+1]] are the kept neighbours of its i-th sentence"""
    D = len(v)
    r = np.uint64(seed * 7919 + 5)
    mul, inc = np.uint64(6364136223846793005), np.uint64(1442695040888963407)
    g = np.empty(D, np.float32)
    total = epochs * len(order)
    done = 0
    for ep in range(epochs):
        for i in order:
            lr = lr0 * (1 - done / total) + 1e-4
            done += 1
            for j in range(off[i], off[i + 1]):
                c = ctx[j]
                for d in range(D):
                    g[d] = 0
                for k in range(NEG + 1):
                    if k == 0:
                        x, lab = np.int64(c), np.float32(1)
                    else:
                        r = r * mul + inc
                        x, lab = np.int64(table[(r >> np.uint64(33)) % np.uint64(len(table))]), np.float32(0)
                        if x == c:
                            continue
                    f = np.float32(0)
                    for d in range(D):
                        f += v[d] * Bm[x, d]
                    f = min(max(f, np.float32(-8)), np.float32(8))
                    e = np.float32((lab - 1 / (1 + np.exp(-f))) * lr)
                    for d in range(D):
                        g[d] += e * Bm[x, d]
                for d in range(D):
                    v[d] += g[d]


t0 = time.time()
tok = np.load(ROOT / 'tokens.npy', mmap_mode='r')[:N].copy()
ends = np.load(ROOT / 'ends.npy')
ends = ends[ends <= N]
vocab = (ROOT / 'vocab-plain.txt').read_text().split('\n')
index = {w: i for i, w in enumerate(vocab)}
A = np.load(ROOT / 'vec-plain.npy')
tok[ends - 1] = -2
cnt = np.bincount(tok[tok >= 0], minlength=len(vocab)).astype(np.float64)
f = cnt / cnt.sum()
with np.errstate(divide='ignore', invalid='ignore'):
    keep = np.where(cnt > 0, np.minimum(1, np.sqrt(SUB / f) + SUB / f), 0)
p = cnt ** 0.75
p /= p.sum()
table = np.repeat(np.arange(len(vocab), dtype=np.int32), np.maximum((p * 2e7).astype(int), (cnt > 0).astype(int)))
path = ROOT / 'out-plain.npy'
if path.exists():
    Bm = np.load(path)
else:
    Bm = np.zeros_like(A)
    K, step = 40_000_000, 4_000_000
    for a in range(0, K, step):
        outputs(tok, keep, table, A, Bm, a, a + step, 0.06 * (1 - a / K) + 1e-3, 0.06 * (1 - (a + step) / K) + 1e-3, a % 1000003 + 7)
        print(a + step, round(time.time() - t0), 's', flush=True)
    raise SystemExit('no out')


def contexts(at, seed):
    """the kept neighbours of each place in the row"""
    rng = np.random.default_rng(seed)
    out, off = [], [0]
    for i in at:
        got = []
        for sgn in (-1, 1):
            j, k = i + sgn, 0
            while k < WIN and 0 <= j < N:
                w = tok[j]
                if w == -2 and sgn == 1:
                    break
                if w == -2:
                    break
                if w >= 0 and rng.random() < keep[w]:
                    k += 1
                    if rng.random() < (WIN - k + 1) / WIN:
                        got.append(w)
                j += sgn
        out += got
        off.append(len(out))
    return np.array(out, np.int32), np.array(off, np.int64)


def place(at, seed=1, epochs=4):
    ctx, off = contexts(at, seed)
    rng = np.random.default_rng(seed)
    v = ((rng.random(A.shape[1]) - 0.5) / A.shape[1]).astype(np.float32)
    order = rng.permutation(len(at))
    learn(ctx, off, order, table, Bm, v, epochs, 0.03, seed)
    return v / np.linalg.norm(v)


# the globe: fitted on cities of one home, as in globe.py
cities = [c for c in json.loads((ROOT / 'cities.json').read_text()) if c['place'] >= 0.25 and cnt[index[c['name']]] >= 100]
U = A / np.maximum(1e-9, np.linalg.norm(A, axis=1, keepdims=True))
xyz = lambda la, lo: np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)
Y = xyz(np.radians([c['lat'] for c in cities]), np.radians([c['lon'] for c in cities]))
X = U[[index[c['name']] for c in cities]]


def fit(sel):
    mx, my = X[sel].mean(0), Y[sel].mean(0)
    M = X[sel] - mx
    W = np.linalg.solve(M.T @ M + np.eye(M.shape[1]), M.T @ (Y[sel] - my))
    return lambda v: (v - mx) @ W + my


def ll(q):
    q = q / np.linalg.norm(q, axis=-1, keepdims=True)
    return [round(float(np.degrees(np.arcsin(q[2]))), 1), round(float(np.degrees(np.arctan2(q[1], q[0]))), 1)]


def km(a, b):
    return float(6371 * np.arccos(np.clip((a * b).sum() / np.linalg.norm(a) / np.linalg.norm(b), -1, 1)))



name_at = lambda w: np.flatnonzero(tok == index[w])

full = fit(np.ones(len(cities), bool))
at = name_at('Plymouth')
CO=xyz(np.radians(39.73),np.radians(-31.11)); NF=xyz(np.radians(47.5),np.radians(-52.7)); IE=xyz(np.radians(51.9),np.radians(-10.4))
for sd in (1, 5, 9, 13, 21):
    q=full(place(at, sd)); print('Plymouth read again, seed', sd, ll(q), 'km Corvo', round(km(q,CO)),'St Johns',round(km(q,NF)),'Ireland',round(km(q,IE)))
def grp(word, west, east):
    at = name_at(word); art = np.searchsorted(ends, at, side='right')
    side = lambda ws: np.bincount(np.searchsorted(ends, np.flatnonzero(np.isin(tok, [index[w] for w in ws if w in index])), side='right'), minlength=len(ends) + 1)[art]
    return at, side(west), side(east)
at,w,e=grp('Plymouth',['Massachusetts'],['Devon','England'])
print('n west',(w>e).sum(),'east',(e>w).sum(),'neither word',((w==0)&(e==0)).sum(),'tie',((w==e)&(w>0)).sum())
for sd in (1,5,9): print('seed',sd,'west',ll(full(place(at[w>e],sd))),'east',ll(full(place(at[e>w],sd))),'neither',ll(full(place(at[(w==0)&(e==0)],sd))))
