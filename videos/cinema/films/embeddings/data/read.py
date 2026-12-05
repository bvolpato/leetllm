#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "numba"]
# ///
"""Step 2. Read the row of words one time, with skip-gram and negative sampling (word2vec).

Each word starts at a random place of 200 numbers. Two words that stand near each other in the text are pulled
together, and five random words are pushed away. That is all. No list of cities, no map.

    read.py plain 198000000    the machine of the film: the first 198 million words of the row

Threads write over each other (Hogwild), so a second run gives the same map and not the same bytes.
"""
import json, pathlib, re, sys, time
import numpy as np, numba as nb

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
RUN = sys.argv[1]
LIMIT = int(sys.argv[2]) if len(sys.argv) > 2 else None
DIM, WIN, NEG, SUB, LR, THREADS = 200, 8, 5, 3e-5, 0.03, 8
nb.set_num_threads(THREADS)


@nb.njit(fastmath=True, parallel=True, cache=False)
def block(tok, keep, table, A, Bm, lo, hi, T, win, neg, lr0, lr1, seed, limit):
    n = hi - lo
    D = A.shape[1]
    for t in nb.prange(T):
        a, b = lo + n * t // T, lo + n * (t + 1) // T
        r = np.uint64(seed * 7919 + t * 104729 + 12345)
        mul, inc = np.uint64(6364136223846793005), np.uint64(1442695040888963407)
        buf = np.empty(1024, np.int64)
        g = np.empty(D, np.float32)
        i = a
        while i < b:
            # gather up to 1024 kept words of one article
            m = 0
            lr = lr0 + (lr1 - lr0) * (i - a) / max(1, b - a)
            while i < b and m < 1024:
                w = tok[i]
                i += 1
                if w == -2:
                    break
                if w < 0 or w >= limit:
                    continue
                r = r * mul + inc
                if np.float64(r >> np.uint64(33)) / 2147483648.0 < keep[w]:
                    buf[m] = w
                    m += 1
            for p in range(m):
                c = buf[p]
                r = r * mul + inc
                s = 1 + np.int64((r >> np.uint64(33)) % np.uint64(win))
                for q in range(max(0, p - s), min(m, p + s + 1)):
                    if q == p:
                        continue
                    o = buf[q]
                    for d in range(D):
                        g[d] = 0
                    for k in range(neg + 1):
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
                        if f > 8:
                            f = np.float32(8)
                        if f < -8:
                            f = np.float32(-8)
                        e = np.float32((lab - 1 / (1 + np.exp(-f))) * lr)
                        for d in range(D):
                            g[d] += e * Bm[x, d]
                        for d in range(D):
                            Bm[x, d] += e * A[o, d]
                    for d in range(D):
                        A[o, d] += g[d]


def main():
    t0 = time.time()
    tok = np.load(ROOT / 'tokens.npy')
    ends = np.load(ROOT / 'ends.npy')
    vocab = (ROOT / 'vocab.txt').read_text().split('\n')
    tok[ends - 1] = -2  # the last word of an article is the wall between two articles
    index = {w: i for i, w in enumerate(vocab)}
    V = len(vocab)
    cnt = np.bincount(tok[tok >= 0], minlength=len(vocab)).astype(np.float64)
    f = cnt / cnt.sum()
    with np.errstate(divide='ignore', invalid='ignore'):
        keep = np.where(cnt > 0, np.minimum(1, np.sqrt(SUB / f) + SUB / f), 0).astype(np.float64)
    p = cnt ** 0.75
    p /= p.sum()
    table = np.repeat(np.arange(len(vocab), dtype=np.int32), np.maximum((p * 2e7).astype(int), (cnt > 0).astype(int)))
    rng = np.random.default_rng(1)
    A = ((rng.random((V + 400, DIM), np.float32) - 0.5) / DIM)[:len(vocab)].copy()
    Bm = np.zeros_like(A)
    N = LIMIT or len(tok)
    # snapshots: dense at the start
    cuts = np.unique(np.round(np.geomspace(2e5, N, 72)).astype(np.int64))
    cuts = np.concatenate([[0], cuts])
    watch = np.array([index[w] for w in json.loads((ROOT / 'watch.json').read_text()) if w in index]) if (ROOT / 'watch.json').exists() else None
    snaps = [A[watch].copy()] if watch is not None else None
    for j in range(len(cuts) - 1):
        lo, hi = int(cuts[j]), int(cuts[j + 1])
        # many small blocks, so that the threads walk over the text together
        step = 4_000_000
        for a in range(lo, hi, step):
            b = min(hi, a + step)
            block(tok, keep, table, A, Bm, a, b, THREADS, WIN, NEG, LR * (1 - a / N) + 1e-4, LR * (1 - b / N) + 1e-4, a % 1000003 + 17, len(vocab))
        if snaps is not None:
            snaps.append(A[watch].copy())
        if j % 8 == 0 or j == len(cuts) - 2:
            print(j, hi, round(time.time() - t0), 's', flush=True)
    np.save(ROOT / f'vec-{RUN}.npy', A)
    (ROOT / f'vocab-{RUN}.txt').write_text('\n'.join(vocab))
    np.save(ROOT / f'cnt-{RUN}.npy', cnt)
    if snaps is not None:
        np.save(ROOT / f'snaps-{RUN}.npy', np.stack(snaps).astype(np.float32))
        np.save(ROOT / f'cuts-{RUN}.npy', cuts)
        (ROOT / f'watch-{RUN}.json').write_text(json.dumps([vocab[i] for i in watch]))
    print('done', round(time.time() - t0), 's')


main()
