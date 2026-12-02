#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "mlx"]
# ///
# After runs.py. Adds to facts.json: the first guess of machine A for each sign on the mist of the film, the flower of the hook,
# the two cats that are in both halves, and to strokes.json the first cats of half B with their strokes.
import base64, json, os
from net import *

doc = json.load(open('facts.json'))
F, R = doc['facts'], doc['runs']
A = load('A')
q = lambda p: np.round(np.asarray(p) * 100).astype(int).ravel().tolist()
mist = mx.array(untouched(0)[..., None])
R['first'] = {w: q(np.array(guess(A, mist, 1.0, i)[0])[..., 0]) for i, w in enumerate(WORDS)}
z = lambda v: (lambda p: (p - p.mean()) / np.linalg.norm(p - p.mean()))(np.array(v, float))
F['first'] = {'cat_is_row_0_of_the_run': round(float(z(R['first']['cat']) @ z(R['hero']['A_guess'][0])), 4), 'cat_against_fish': round(float(z(R['first']['cat']) @ z(R['first']['fish'])), 3)}
cats, flowers = np.load(HOME + 'data/cat.npy', mmap_mode='r'), np.load(HOME + 'data/flower.npy', mmap_mode='r')
R['stranger'] = {'note': 'a flower by a person, row 19 of the flowers: the old drawing that comes back in the hook', 'x': q(to_x(np.array(flowers[19]).astype(np.float32) / 255))}
R['both'] = {'rows': [95497, 105804], 'twins': [19273, 21856], 'drawings': [base64.b64encode(np.array(cats[i]).tobytes()).decode() for i in (95497, 105804)]}
assert np.array_equal(cats[95497], cats[19273]) and np.array_equal(cats[105804], cats[21856])
# The window of 'they were taught to see through mist': row 42 of the cats (a drawing of half A), the mist of the lesson, t = 0.72, and what machine A says is behind it.
t_, w0 = 0.72, np.array(R['lesson']['mist'], np.float32).reshape(1, 28, 28) / 100
x0 = to_x(np.array(cats[42]).reshape(1, 28, 28).astype(np.float32) / 255)
x_ = math.cos(t_ * math.pi / 2) * x0 + math.sin(t_ * math.pi / 2) * w0
d_, _ = guess(A, mx.array(x_[..., None].astype(np.float32)), t_, 0)
R['through'] = {'row': 42, 't': t_, 'window': q(x_), 'says_drawing': q(np.array(d_)[..., 0])}
F['through'] = {'drawing_right': round(float(z(R['through']['says_drawing']) @ z(x0.ravel())), 3)}
print(F['through'])
json.dump(doc, open('facts.json', 'w'), separators=(',', ':'))
s = json.load(open('strokes.json'))
lines = [json.loads(l) for l in open(HOME + 'web/cat-60000.ndjson').read().split('\n') if l]
# Are these the strokes of the rows? Each stroke must lie on the ink of its bitmap.
on = []
for i, o in enumerate(lines[:60]):
    b = np.array(cats[60000 + i]).reshape(28, 28)
    xs, ys = [x for st in o['drawing'] for x in st[0]], [y for st in o['drawing'] for y in st[1]]
    ox, oy = (256 - max(xs) - min(xs)) / 2 + 24, (256 - max(ys) - min(ys)) / 2 + 24
    on.append(np.mean([b[min(27, int((y + oy) * 28 / 304)), min(27, int((x + ox) * 28 / 304))] > 60 for x, y in zip(xs, ys)]))
print('points of the strokes that are on the ink of their row: lowest', round(min(on), 2), 'median', round(float(np.median(on)), 2))
s['cats_B'] = [{'row': 60000 + i, 'country': o['countrycode'], 'strokes': o['drawing']} for i, o in enumerate(lines)]
json.dump(s, open('strokes.json', 'w'), separators=(',', ':'))
print(F['first'])
