#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "mlx", "pillow"]
# ///
# After runs.py: uv run --script leans.py. Adds to facts.json what the mist holds before the first breath, who decides when, and the light through two panes.
import json
from PIL import Image
from net import *

doc = json.load(open('facts.json'))
F, R = doc['facts'], doc['runs']
A, B = load('A'), load('B')
N = 256
mist = np.concatenate([untouched(s) for s in range(N)])
other = np.random.default_rng(99).standard_normal(mist.shape).astype(np.float32)
a, sa, ga = dig(A, mist, 0, trace=True)
b = dig(B, mist, 0)
bo = dig(B, other, 0)


def z(p):
    p = np.asarray(p, np.float32).reshape(len(p), -1)
    p = p - p.mean(1, keepdims=True)
    return p / np.linalg.norm(p, axis=1, keepdims=True)


def same(p, r):
    return (z(p) * z(r)).sum(1)


def pct(v):
    return {str(p): round(float(np.percentile(v, p)), 3) for p in (0, 5, 50, 95, 100)}


def q(p):
    return np.round(np.asarray(p) * 100).astype(int).ravel().tolist()


# Before the first breath: how much does untouched mist look like the cat that comes out of it?
XA = to_x(drawings('A')[0].reshape(HALF, 784).astype(np.float32) / 255)
XB = to_x(drawings('B')[0].reshape(HALF, 784).astype(np.float32) / 255)
s = np.array(mx.array(z(mist)) @ mx.array(z(XA)).T)
own = same(mist, a)
moved = np.full(N, -1.0)                                       # the same search if each real cat may also be moved (up to 2 cells) and mirrored
for mirror in (False, True):
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            m = np.roll(np.roll(mist[:, :, ::-1] if mirror else mist, dy, 1), dx, 2)
            moved = np.maximum(moved, np.array(mx.max(mx.array(z(m)) @ mx.array(z(XA)).T, axis=1)))
F['lean'] = {'mist_to_its_own_cat': pct(own), 'mist_to_the_cat_of_another_window': pct(same(mist, np.roll(a, 1, 0))), 'mist_to_the_cat_of_the_other_reader': pct(same(mist, b)),
             'mist_to_a_real_cat_chosen_blindly': pct(s[:, 0]), 'mist_to_the_best_of_60000_real_cats': pct(s.max(1)), 'hero_own': round(float(own[0]), 3), 'mist_to_the_best_of_60000_moved_and_mirrored': pct(moved), 'hero_best_moved_and_mirrored': round(float(moved[0]), 3), 'windows_where_its_own_cat_beats_all_60000_moved_and_mirrored': int((own > moved).sum()), 'hero_best_of_60000': round(float(s[0].max()), 3),
             'windows_where_its_own_cat_beats_all_60000': int((own > s.max(1)).sum()), 'of': N}

# Who decides? The window of the film: after k breaths give it new mist and keep its marks, or keep its mist and blur its marks
rows, M = [], {}
for k in (2, 5, 10, 15, 20, 25):
    t = 1 - k / 50
    ca, cs = math.cos(t * math.pi / 2), math.sin(t * math.pi / 2)
    d = ga[k - 1]
    w = (sa[k] - ca * d) / cs
    p = dig(A, ca * d + cs * other, 0, breaths=50 - k, start=t)
    r = dig(A, ca * ga[0] + cs * w, 0, breaths=50 - k, start=t)
    M[str(k)] = {'hero_marks_kept_mist_new': round(float(same(p[:1], a[:1])[0]), 3), 'hero_mist_kept_marks_blurred': round(float(same(r[:1], a[:1])[0]), 3),
                 'median_marks_kept_mist_new': round(float(np.median(same(p, a))), 3), 'median_mist_kept_marks_blurred': round(float(np.median(same(r, a))), 3)}
    R.setdefault('new_mist_after', {})[str(k)] = q(p[:1])
    rows.append(np.concatenate([p[0], r[0], sa[k, 0], ga[min(k, 49), 0]], 1))
F['who_decides'] = M
F['who_decides']['note'] = 'same numbers as F.marks, with the window of the film (seed 0) beside the median of 256'


# The film draws the pictures as they are in this file (hundredths), so the counts below are made from the same rounded pictures.
a, b, mist = np.round(a, 2), np.round(b, 2), np.round(mist, 2)


def line(p):
    return to_ink(p) > 0.5


def light(p, r):
    """Share of the line of p where the pane r is clear too."""
    return (line(p) & line(r)).sum((-1, -2)) / line(p).sum((-1, -2))


def place(p, r):
    """The fairest slide: move r by up to 2 cells and mirror it if that is closer (correlation)."""
    return max(((float(same(p, np.roll(np.roll(m, dy, 1), dx, 2))[0]), mi, dy, dx) for mi, m in ((0, r), (1, r[:, :, ::-1])) for dy in range(-2, 3) for dx in range(-2, 3)))


F['light'] = {'hero_A_through_B': round(float(light(a[:1], b[:1])[0]), 3), 'median_A_through_B': round(float(np.median(light(a, b))), 3),
              'hero_A_through_the_cat_of_window_1': round(float(light(a[:1], a[1:2])[0]), 3), 'median_A_through_the_cat_of_the_next_window': round(float(np.median(light(a, np.roll(a, 1, 0)))), 3)}
for name in ('closest_in_A', 'closest_in_B'):
    c = np.array(R['hero'][name], np.float32).reshape(1, 28, 28) / 100
    v, mi, dy, dx = place(a[:1], c)
    m = np.roll(np.roll(c[:, :, ::-1] if mi else c, dy, 1), dx, 2)
    R['hero'][name + '_placed'] = q(m)
    F['light']['hero_A_through_' + name] = {'placed_for_the_best_match': round(float(light(a[:1], m)[0]), 3), 'correlation': round(v, 3), 'mirrored': bool(mi), 'moved_down_right': [dy, dx]}

# The hundred clearest drops of the untouched mist of the film: how many lie on a line?
top = np.argsort(-mist[0].ravel())[:100]
R['hero']['hundred_clearest'] = top.tolist()
F['hundred'] = {'on_the_cat_of_A': int(line(a[0]).ravel()[top].sum()), 'on_the_cat_of_B': int(line(b[0]).ravel()[top].sum()), 'by_luck': round(100 * float(line(a[0]).mean()), 1),
                'on_the_closest_real_cat': int(line(np.array(R['hero']['closest_in_A_placed']).reshape(28, 28) / 100).ravel()[top].sum()), 'on_the_cat_of_window_1': int(line(a[1]).ravel()[top].sum()),
                'median_of_256_windows': int(np.median([line(a[i]).ravel()[np.argsort(-mist[i].ravel())[:100]].sum() for i in range(N)])), 'median_by_luck': round(100 * float(np.median(line(a).mean((1, 2)))), 1)}
json.dump(doc, open('facts.json', 'w'), separators=(',', ':'))
print(json.dumps({k: F[k] for k in ('lean', 'light', 'hundred')}, indent=1))
im = np.clip(to_ink(np.concatenate(rows, 0)), 0, 1)
Image.fromarray((255 - im * 255).astype(np.uint8)).resize((4 * 28 * 6, len(rows) * 28 * 6), 0).save(HOME + 'out/leans.png')
big = np.clip(to_ink(sa[10, 0]) * 0.6 + 0.2, 0, 1)
Image.fromarray((255 - big * 255).astype(np.uint8)).resize((840, 840), Image.BICUBIC).save(HOME + 'out/k10.png')
