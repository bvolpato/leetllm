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
HERE = pathlib.Path(__file__).parent
WIN, NEG, SUB, T, N = 8, 5, 3e-5, 8, 198_000_000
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
    np.save(path, Bm)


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
res = {}
rng = np.random.default_rng(3)
# again
pick = rng.choice([i for i, c in enumerate(cities) if cnt[index[c['name']]] >= 400], 60, replace=False)
rows = []
for i in pick:
    g = fit(np.arange(len(cities)) != i)
    v = place(name_at(cities[i]['name'])[:3000], 11)
    rows.append([cities[i]['name'], km(g(X[i]), Y[i]), km(g(v), Y[i]), km(g(v), g(X[i])), float(v @ X[i])])
r = np.array([x[1:] for x in rows])
res['again'] = dict(median_error_first=round(float(np.median(r[:, 0]))), median_error_again=round(float(np.median(r[:, 1]))), median_shift=round(float(np.median(r[:, 2]))), cosine=round(float(np.median(r[:, 3])), 3), n=len(r))
print('again', res['again'], round(time.time() - t0), flush=True)
# small: the same with few sentences, because a side of a split name has few
rows = []
for i in pick[:30]:
    g = fit(np.arange(len(cities)) != i)
    at = name_at(cities[i]['name'])
    if len(at) < 1200:
        continue
    v = place(rng.permutation(at)[:350], 12)
    rows.append([cities[i]['name'], km(g(v), Y[i]), km(g(v), g(X[i]))])
r = np.array([x[1:] for x in rows])
res['small'] = dict(n=len(r), mentions=350, median_error=round(float(np.median(r[:, 0]))), median_shift=round(float(np.median(r[:, 1]))))
print('small', res['small'], round(time.time() - t0), flush=True)
# split
def split(word, west, east):
    at = name_at(word)
    art = np.searchsorted(ends, at, side='right')
    side = lambda ws: np.bincount(np.searchsorted(ends, np.flatnonzero(np.isin(tok, [index[w] for w in ws if w in index])), side='right'), minlength=len(ends) + 1)[art]
    w, e = side(west), side(east)
    out = dict(all=dict(n=len(at), at=ll(full(U[index[word]])), again=ll(full(place(at)))))
    for k, m in (('west', w > e), ('east', e > w)):
        q = full(place(at[m]))
        out[k] = dict(n=int(m.sum()), at=ll(q), km_home=round(km(q, xyz(*np.radians(HOME[word][k])))))
    return out


HOME = dict(Plymouth=dict(west=(41.96, -70.67), east=(50.37, -4.14)), Birmingham=dict(west=(33.52, -86.80), east=(52.48, -1.90)),
            Cambridge=dict(west=(42.37, -71.11), east=(52.21, 0.12)), Worcester=dict(west=(42.26, -71.80), east=(52.19, -2.22)),
            Newport=dict(west=(41.49, -71.31), east=(51.59, -3.00)), Portsmouth=dict(west=(36.84, -76.30), east=(50.80, -1.09)),
            Georgia=dict(west=(32.17, -82.90), east=(42.32, 43.36)))
res['split'] = {}
for word, west, east in (('Plymouth', ['Massachusetts'], ['Devon', 'England']), ('Birmingham', ['Alabama'], ['England', 'Midlands']), ('Cambridge', ['Massachusetts', 'Harvard'], ['England', 'English']),
                         ('Worcester', ['Massachusetts'], ['England', 'Worcestershire']), ('Newport', ['Rhode', 'Virginia'], ['Wales', 'England']), ('Portsmouth', ['Virginia', 'Hampshire_NH', 'Ohio'], ['England', 'Hampshire']), ('Georgia', ['Atlanta', 'Savannah', 'Florida'], ['Tbilisi', 'Soviet', 'Russian'])):
    res['split'][word] = split(word, west, east)
    print(word, 'apart', round(km(xyz(*np.radians(HOME[word]['west'])), xyz(*np.radians(HOME[word]['east'])))), res['split'][word], round(time.time() - t0), flush=True)
# merge
am = [i for i, c in enumerate(cities) if c['cc'] in ('US', 'CA') and 500 <= cnt[index[c['name']]] <= 12000 and c['lon'] > -100]
eu = [i for i, c in enumerate(cities) if c['cc'] in ('GB', 'IE', 'FR', 'ES', 'PT', 'NL', 'BE', 'DE', 'NO', 'DK', 'SE') and 500 <= cnt[index[c['name']]] <= 12000]
rng.shuffle(am)
pairs, used = [], set()
for i in am:
    for j in rng.permutation(eu):
        if j in used:
            continue
        ra = cnt[index[cities[i]['name']]] / cnt[index[cities[j]['name']]]
        if 0.8 < ra < 1.25:
            pairs.append((i, int(j)))
            used.add(int(j))
            break
    if len(pairs) == 60:
        break
res['merge'] = []
for i, j in pairs:
    sel = np.ones(len(cities), bool)
    sel[[i, j]] = False
    g = fit(sel)
    a, b = name_at(cities[i]['name']), name_at(cities[j]['name'])
    n = min(len(a), len(b), 3000)
    v = place(np.concatenate([a[:n], b[:n]]), 21)
    res['merge'].append(dict(west=cities[i]['name'], east=cities[j]['name'], n=int(n), w=ll(g(X[i])), e=ll(g(X[j])), both=ll(g(v))))
box = lambda q: 30 < q[0] < 64 and -58 < q[1] < -12
m = res['merge']
print('merge', len(m), 'in the box: west', sum(box(x['w']) for x in m), 'east', sum(box(x['e']) for x in m), 'both', sum(box(x['both']) for x in m))
for x in m:
    print('   ', x['west'], x['east'], x['n'], x['w'], x['e'], x['both'])
# share
res['share'] = []
W0, E0 = ('Baltimore', 'Liverpool')
iw, ie = ([c['name'] for c in cities].index(w) if w in [c['name'] for c in cities] else None for w in (W0, E0))
if iw is not None and ie is not None:
    sel = np.ones(len(cities), bool)
    sel[[iw, ie]] = False
    g = fit(sel)
    a, b = rng.permutation(name_at(W0)), rng.permutation(name_at(E0))
    for s in np.linspace(0, 1, 11):
        k = round(3000 * s)
        v = place(np.concatenate([a[:k], b[:3000 - k]]), 31)
        res['share'].append(dict(west=round(float(s), 1), at=ll(g(v))))
    print('share', res['share'])
(ROOT / 'twins-result.json').write_text(json.dumps(res))
print(round(time.time() - t0), 's')
