#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "mlx", "pillow"]
# ///
# All experiments of the film, after train.py: uv run --script runs.py. Writes facts.json.
# untouched(seed) is the mist on a window that nobody touched. Seed 0 is the window of the film (the first that we tried).
import json, time
from PIL import Image
from net import *

T0 = time.time()
A, B, TEN = load('A'), load('B'), load('a10')
F = {}                                                         # facts
R = {}                                                         # runs: arrays in hundredths of x


def q(a):
    return np.round(np.asarray(a) * 100).astype(int).reshape(len(a), -1).tolist() if np.asarray(a).ndim > 2 else np.round(np.asarray(a) * 100).astype(int).ravel().tolist()


def z(p):
    p = np.asarray(p, np.float32).reshape(len(p), -1)
    p = p - p.mean(1, keepdims=True)
    return p / np.linalg.norm(p, axis=1, keepdims=True)


def same(p, r):
    return (z(p) * z(r)).sum(1)


def pct(v, ps=(0, 5, 10, 25, 50, 75, 90, 95, 100)):
    return {str(p): round(float(np.percentile(v, p)), 3) for p in ps}


inkA, inkB = drawings('A')[0], drawings('B')[0]                # the 60,000 cats of each half
XA, XB = (to_x(i.reshape(HALF, 784).astype(np.float32) / 255) for i in (inkA, inkB))
ZA, ZB = mx.array(z(XA)), mx.array(z(XB))


def nearest(p, Z):
    """The closest drawing (correlation), also if the picture is moved by up to 2 cells or mirrored."""
    best, who = np.full(len(p), -1.0), np.zeros(len(p), int)
    for mirror in (False, True):
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                m = np.roll(np.roll(p[:, :, ::-1] if mirror else p, dy, 1), dx, 2)
                s = mx.array(z(m)) @ Z.T
                mx.eval(s)
                i, v = np.array(mx.argmax(s, 1)), np.array(mx.max(s, 1))
                up_ = v > best
                best[up_], who[up_] = v[up_], i[up_]
    return best, who


def perfect(X, x, breaths=50):
    """The reader that forgets nothing: the exact best answer to 'what is under this mist?' for a set of drawings.
    It weighs each drawing by how likely it makes the mist (Bayes), and takes the mean. Same breaths as dig."""
    X, n2 = mx.array(X), mx.array((X ** 2).sum(1))
    x = mx.array(x.reshape(len(x), 784))
    ts = np.linspace(1, 0, breaths + 1)
    seen = [np.array(x)]
    for t, u in zip(ts[:-1], ts[1:]):
        a, s = math.cos(t * math.pi / 2), math.sin(t * math.pi / 2)
        p = mx.softmax((a * (x @ X.T) - 0.5 * a * a * n2) / (s * s), axis=1)
        d = p @ X
        x = math.cos(u * math.pi / 2) * d + math.sin(u * math.pi / 2) * (x - a * d) / s
        mx.eval(x, p)
        seen.append(np.array(x))
    return np.stack(seen).reshape(breaths + 1, -1, 28, 28), np.array(mx.argmax(p, 1)), np.array(mx.max(p, 1))


# 1. The pair: two readers with no drawing in common, the same mist, 256 windows (seeds 0 to 255)
N = 256
mist = np.concatenate([untouched(s) for s in range(N)])
a, sa, ga = dig(A, mist, 0, trace=True)
b, sb, gb = dig(B, mist, 0, trace=True)
c = same(a, b)
F['pair'] = {'windows': N, 'same_mist': pct(c), 'other_mist': pct(same(a, np.roll(b, 1, 0))), 'hero': round(float(c[0]), 3), 'hero_rank_from_best': int((c > c[0]).sum()) + 1,
             'share_over_0.9': round(float((c > 0.9).mean()), 3), 'share_over_0.8': round(float((c > 0.8).mean()), 3), 'first24': [round(float(v), 2) for v in c[:24]]}


def line(p):
    return to_ink(p) > 0.5


def through(p, r):
    """Slide one window over the other: how much of the line of p gets light through r (within one cell of a line of r)."""
    lr = line(r)
    grow = np.zeros_like(lr)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            grow |= np.roll(np.roll(lr, dy, -2), dx, -1)
    return ((line(p) & lr).sum((-1, -2)) / line(p).sum((-1, -2)), (line(p) & grow).sum((-1, -2)) / line(p).sum((-1, -2)))


ex, near_ = through(a, b)
F['slide'] = {'same_mist_exact': pct(ex), 'same_mist_within_one_cell': pct(near_), 'hero_exact': round(float(ex[0]), 3), 'hero_within_one_cell': round(float(near_[0]), 3)}

# 2. Is it a copy? The closest of the 60,000 + 60,000 cats, for 64 windows, and for 64 cats by people that no reader saw
k = 64
na, ia = nearest(a[:k], ZA)
nb, ib = nearest(a[:k], ZB)
held = np.array(np.load(HOME + 'data/cat.npy', mmap_mode='r')[120000:120000 + k]).reshape(k, 28, 28)
hx = to_x(held.astype(np.float32) / 255)
ha, _ = nearest(hx, ZA)
hb, _ = nearest(hx, ZB)
F['copy'] = {'windows': k, 'to_the_other_reader': pct(c[:k]), 'to_closest_of_its_60000': pct(na), 'to_closest_of_the_other_60000': pct(nb),
             'new_human_cats_to_closest_of_A': pct(ha), 'new_human_cats_to_closest_of_B': pct(hb),
             'hero': {'to_B_reader': round(float(c[0]), 3), 'closest_in_A': [round(float(na[0]), 3), int(ia[0])], 'closest_in_B': [round(float(nb[0]), 3), int(ib[0]) + HALF]},
             'moved_mirrored': 'up to 2 cells, and mirrored'}

# 3. Ten drawings: the same network, the same steps, the same mist, only fewer drawings
t10, s10, _ = dig(TEN, mist, 0, trace=True)
zt = z(t10) @ z(XA[:10]).T
F['ten'] = {'copies_over_0.99': int((zt.max(1) > 0.99).sum()), 'of': N, 'lowest': round(float(zt.max(1).min()), 4), 'how_often_each': np.bincount(zt.argmax(1), minlength=10).tolist(), 'hero_is_drawing': int(zt[0].argmax())}

# 4. The reader that forgets nothing
pa, qa, wa = perfect(XA, mist[:k])
pb, qb, wb = perfect(XB, mist[:k])
F['perfect'] = {'windows': k, 'A_to_its_drawing_min': round(float(same(pa[-1], XA[qa]).min()), 5), 'B_to_its_drawing_min': round(float(same(pb[-1], XB[qb]).min()), 5),
                'A_against_B': pct(same(pa[-1], pb[-1])), 'hero_A_drawing': int(qa[0]), 'hero_B_drawing': int(qb[0]) + HALF, 'hero_A_against_B': round(float(same(pa[-1][:1], pb[-1][:1])[0]), 3),
                'slide_exact': pct(through(pa[-1], pb[-1])[0]), 'hero_slide_exact': round(float(through(pa[-1][:1], pb[-1][:1])[0][0]), 3), 'hero_slide_within_one_cell': round(float(through(pa[-1][:1], pb[-1][:1])[1][0]), 3)}

# 5. The first look, and the plan to wipe at once
mean = XA.mean(0).reshape(1, 28, 28)
first = ga[0]
F['ghost'] = {'first_look_against_mean_of_60000_cats': pct(same(first, np.repeat(mean, N, 0))), 'first_look_of_two_windows': round(float(same(first[:1], first[1:2])[0]), 4)}
jumps = {n: dig(A, mist[:1], 0, breaths=n) for n in (1, 2, 5, 10, 25, 50, 200)}
F['jumps'] = {str(n): round(float(same(v, a[:1])[0]), 3) for n, v in jumps.items()}

# 6. When does it know? The guess after each look against the cat that it ends with, and the mist itself against that cat
ts = np.linspace(1, 0, 51)
kg = np.stack([same(g, a) for g in ga])                        # look k sees the window after k breaths
km = np.stack([same(s, a) for s in sa])
F['knows'] = {'median_guess_after_k_breaths': [round(float(v), 3) for v in np.median(kg, 1)], 'median_mist_after_k_breaths': [round(float(v), 3) for v in np.median(km, 1)],
              'hero_guess': [round(float(v), 3) for v in kg[:, 0]], 'hero_mist': [round(float(v), 3) for v in km[:, 0]],
              'share_of_mist_in_window_after_k': [round(float(math.sin(t * math.pi / 2) ** 2), 3) for t in ts]}

# 7. It finds its own mark, and believes it. After k breaths: keep the marks and change all the mist, or keep the mist and take the marks away
rng = np.random.default_rng(99)
other = rng.standard_normal(mist.shape).astype(np.float32)
out = {}
for kk in (2, 5, 8, 10, 15, 20):
    t = ts[kk]
    ca, cs = math.cos(t * math.pi / 2), math.sin(t * math.pi / 2)
    d = ga[kk - 1]                                             # the marks on the glass after kk breaths are ca * d
    w = (sa[kk] - ca * d) / cs
    new_mist = dig(A, ca * d + cs * other, 0, breaths=50 - kk, start=t)
    no_marks = dig(A, ca * first + cs * w, 0, breaths=50 - kk, start=t)      # marks replaced by the blur of the first look
    out[str(kk)] = {'marks_kept_mist_new': round(float(np.median(same(new_mist, a))), 3), 'mist_kept_marks_blurred': round(float(np.median(same(no_marks, a))), 3)}
F['marks'] = out
F['marks']['mist_new_from_the_start'] = round(float(np.median(same(dig(A, other, 0), a))), 3)

# 8. The same mist, other words
fl, sfl, gfl = dig(A, mist[:24], 1, trace=True)
fi, sfi, gfi = dig(A, mist[:24], 2, trace=True)
flb, fib = dig(B, mist[:24], 1), dig(B, mist[:24], 2)
F['words'] = {'flower_A_against_B': pct(same(fl, flb)), 'fish_A_against_B': pct(same(fi, fib)), 'hero_flower_A_against_B': round(float(same(fl, flb)[0]), 3), 'hero_fish_A_against_B': round(float(same(fi, fib)[0]), 3)}

# 9. One lesson: a drawing that the reader was taught with, mist that we made, and what the reader says is mist
ls = {}
w0 = untouched(1000)
for t in (0.2, 0.5, 0.8):
    ca, cs = math.cos(t * math.pi / 2), math.sin(t * math.pi / 2)
    x = ca * XA[3].reshape(1, 28, 28) + cs * w0
    d, w = guess(A, mx.array(x[..., None].astype(np.float32)), t, 0)
    ls[str(t)] = {'window': q(x), 'says_drawing': q(np.array(d)[..., 0]), 'says_mist': q(np.array(w)[..., 0]), 'mist_right': round(float(same(np.array(w)[..., 0], w0)[0]), 3), 'drawing_right': round(float(same(np.array(d)[..., 0], XA[3:4])[0]), 3)}
F['lesson_fit'] = {t: {'mist_right': v['mist_right'], 'drawing_right': v['drawing_right']} for t, v in ls.items()}

F['size'] = {'numbers_in_a_reader': int(sum(v.size for _, v in tree_flatten(A.parameters()))), 'cells_in_60000_cats': HALF * 784, 'cells_in_180000_drawings': HALF * 3 * 784, 'breaths': 50, 'cells_in_a_window': 784}
F['train'] = {n: {k2: v for k2, v in json.load(open(HOME + f'ckpt/{n}.json')).items() if k2 != 'loss'} | {'loss_first_last': [json.load(open(HOME + f'ckpt/{n}.json'))['loss'][0][1], float(np.mean([l for _, l in json.load(open(HOME + f'ckpt/{n}.json'))['loss'][-10:]]))]} for n in ('A', 'B', 'a10')}

# Strokes of ten drawings of half A (rows 0 to 9 of the file, the ten of a10), so that a finger can draw them
strokes = [json.loads(l) for l in open(HOME + 'web/cat-head.ndjson').read().split('\n')[:10]]
R['ten'] = [{'row': i, 'x': q(XA[i].reshape(1, 28, 28))[0], 'country': o['countrycode'], 'key_id': o['key_id'], 'strokes': o['drawing']} for i, o in enumerate(strokes)]
R['note'] = 'Each picture is 784 integers, hundredths of x, row by row from the top left. ink (0 to 1, how clear the glass is) = x * 0.33 + 0.17. Windows after 0 to 50 breaths.'
R['hero'] = {'mist': q(mist[:1])[0], 'A_window': q(sa[:, 0]), 'A_guess': q(ga[:, 0]), 'B_window': q(sb[:, 0]), 'B_guess': q(gb[:, 0]), 'flower_window': q(sfl[:, 0]), 'fish_window': q(sfi[:, 0]),
             'perfect_A_window': q(pa[:, 0]), 'perfect_B_window': q(pb[:, 0]), 'ten_window': q(s10[:, 0]), 'closest_in_A': q(XA[ia[0]].reshape(1, 28, 28))[0], 'closest_in_B': q(XB[ib[0]].reshape(1, 28, 28))[0], 'mean_of_60000_cats': q(mean)[0], 'one_breath': q(jumps[1])[0]}
R['row_of_windows'] = [{'seed': i, 'A': q(a[i:i + 1])[0], 'B': q(b[i:i + 1])[0], 'same': round(float(c[i]), 2)} for i in range(24)]
R['lesson'] = {'drawing_row': 3, 'mist': q(w0)[0], 'at': ls}
R['stranger'] = {'note': 'a flower by a person, row 0 of the flowers: the old drawing that comes back in the hook', 'x': q(to_x(drawings('A')[1][0].reshape(1, 28, 28).astype(np.float32) / 255))[0],
                 'strokes': json.loads(open(HOME + 'web/flower-head.ndjson').read().split('\n')[0])['drawing']}
F['seconds_for_runs'] = round(time.time() - T0, 1)
json.dump({'facts': F, 'runs': R}, open('facts.json', 'w'), separators=(',', ':'))
print(json.dumps(F, indent=1))

g = lambda p: np.concatenate(list(np.asarray(p).reshape(-1, 28, 28)), 1)
K = [0, 1, 2, 4, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50]
rows = [g(sa[K, 0]) / 1.5, g(ga[[min(i, 49) for i in K], 0]), g(sb[K, 0]) / 1.5, g(gb[[min(i, 49) for i in K], 0]), g(sfl[K, 0]), g(sfi[K, 0]), g(pa[K, 0]), g(pb[K, 0]), g(s10[K, 0]),
        g(np.concatenate([XA[ia[0]].reshape(1, 28, 28), XB[ib[0]].reshape(1, 28, 28), mean, jumps[1], jumps[2], jumps[5], jumps[10], jumps[25], jumps[50], jumps[200], flb[:1], fib[:1], fl[:1], fi[:1], a[:1], b[:1]]))]
im = np.clip(to_ink(np.concatenate(rows, 0)), 0, 1)
Image.fromarray((255 - im * 255).astype(np.uint8)).resize((16 * 28 * 4, len(rows) * 28 * 4), 0).save(HOME + 'out/runs.png')
