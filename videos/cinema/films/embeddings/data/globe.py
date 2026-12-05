#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Step 5. One ruler from the numbers to the globe, and every number that the film shows.

The ruler is a ridge regression from the 200 numbers of a word to a point on the unit globe. It is fitted on the names of
cities that have one home only. Ten folds: a city is judged by a ruler that never saw it. The machine never saw a map:
tokens.py and read.py use text only, and places.py chooses the cities by the name, by the people of GeoNames and by the
words in front of the name, never by the result.

Writes facts.json (what the film says) and tracks.json (the way of 220 words while the machine reads).
"""
import json, pathlib
import numpy as np

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
HERE = pathlib.Path(__file__).parent
R = 6371.0
BOX = dict(south=30, north=64, west=-58, east=-12)  # open water between the two coasts


def xyz(lat, lon):
    lat, lon = np.radians(lat), np.radians(lon)
    return np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1)


def ll(p):
    p = p / np.linalg.norm(p, axis=-1, keepdims=True)
    return np.stack([np.degrees(np.arcsin(p[..., 2])), np.degrees(np.arctan2(p[..., 1], p[..., 0]))], -1)


def km(a, b):
    a = a / np.linalg.norm(a, axis=-1, keepdims=True)
    b = b / np.linalg.norm(b, axis=-1, keepdims=True)
    return R * np.arccos(np.clip((a * b).sum(-1), -1, 1))


def inbox(q):
    q = np.atleast_2d(q)
    return (q[:, 0] > BOX['south']) & (q[:, 0] < BOX['north']) & (q[:, 1] > BOX['west']) & (q[:, 1] < BOX['east'])


# the coast of Natural Earth 50m (the 110m coast has no Azores), to say how far a point in the water is from land
coast = json.loads((ROOT / 'dl-ne/coast50.json').read_text())
pts = []
for f in coast['features']:
    g = f['geometry']
    for line in (g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]):
        for lon, lat in line:
            pts.append((lat, lon))
COAST = xyz(*np.array(pts).T)


def to_land(q):
    return int(km(np.asarray(q)[None, :], COAST).min())


vocab = (ROOT / 'vocab-plain.txt').read_text().split('\n')
index = {w: i for i, w in enumerate(vocab)}
A = np.load(ROOT / 'vec-plain.npy')
cnt = np.load(ROOT / 'cnt-plain.npy')
U = A / np.maximum(1e-9, np.linalg.norm(A, axis=1, keepdims=True))
cities = [c for c in json.loads((ROOT / 'cities.json').read_text()) if c['place'] >= 0.25 and cnt[index[c['name']]] >= 100]
shared = json.loads((ROOT / 'shared.json').read_text())
X = U[[index[c['name']] for c in cities]]
Y = xyz(np.array([c['lat'] for c in cities]), np.array([c['lon'] for c in cities]))
LAM = 1.0


def fit(sel):
    mx, my = X[sel].mean(0), Y[sel].mean(0)
    M = X[sel] - mx
    W = np.linalg.solve(M.T @ M + LAM * np.eye(M.shape[1]), M.T @ (Y[sel] - my))
    return W, mx, my


fold = np.random.default_rng(0).permutation(len(cities)) % 10
P = np.zeros_like(Y)
for k in range(10):
    W, mx, my = fit(fold != k)
    P[fold == k] = (X[fold == k] - mx) @ W + my
err = km(P, Y)
W, mx, my = fit(np.ones(len(cities), bool))
read = lambda w: (U[index[w]] - mx) @ W + my
cc = np.array([c['cc'] for c in cities])
pos = ll(P)
facts = dict(
    machine=dict(words_read=198_000_000, articles=312_244, vocabulary=len(vocab), numbers_per_word=200,
                 window=8, negative=5, source='English Wikipedia 20231101, shards 0 and 1 of 41 (the row of tokens.py is longer; read.py stops at 198,000,000)'),
    globe=dict(cities=len(cities), r2=round(float(1 - ((P - Y) ** 2).sum() / ((Y - Y.mean(0)) ** 2).sum()), 3),
               median_km=round(float(np.median(err))), mean_km=round(float(err.mean())),
               under_500=round(float((err < 500).mean()), 3), under_1000=round(float((err < 1000).mean()), 3),
               over_3000=round(float((err > 3000).mean()), 3),
               best=[[cities[i]['name'], int(err[i])] for i in np.argsort(err)[:12]],
               in_box=dict(all=round(float(inbox(pos).mean()), 3), GB=round(float(inbox(pos[cc == 'GB']).mean()), 3),
                           US=round(float(inbox(pos[cc == 'US']).mean()), 3), count=int(inbox(pos).sum()))),
    box=BOX)
# names with one spelling and two homes, one in Great Britain and one in the United States
two = []
for s in shared:
    gb = [h for h in s['homes'] if h['cc'] == 'GB' and h['pop'] >= 20000]
    us = [h for h in s['homes'] if h['cc'] == 'US' and h['pop'] >= 20000]
    # this was the first rule. A narrower one, made after the count was known, gave 11 of 15. The film says the first one.
    if gb and us and s['place'] >= 0.25 and s['count'] >= 700:
        q = read(s['name'])
        a, b = xyz(gb[0]['lat'], gb[0]['lon']), xyz(us[0]['lat'], us[0]['lon'])
        mid = (a + b) / 2
        two.append(dict(name=s['name'], count=s['count'], at=np.round(ll(q), 1).tolist(),
                        gb=[gb[0]['lat'], gb[0]['lon']], us=[us[0]['lat'], us[0]['lon']],
                        km_gb=int(km(q, a)), km_us=int(km(q, b)), km_mid=int(km(q, mid)),
                        apart=int(km(a, b)), in_box=bool(inbox(ll(q))[0]), km_land=to_land(q)))
two.sort(key=lambda t: -t['count'])
near = np.array([min(t['km_gb'], t['km_us']) for t in two])
facts['two_homes'] = dict(n=len(two), in_box=sum(t['in_box'] for t in two),
                          median_km_to_nearer_home=int(np.median(near)),
                          median_km_to_halfway=int(np.median([t['km_mid'] for t in two])),
                          median_apart=int(np.median([t['apart'] for t in two])), names=two)
# the three experiments of twins.py
tw = json.loads((ROOT / 'twins-result.json').read_text())
m = tw['merge']
mid = [km(xyz(*x['both']), (xyz(*x['w']) + xyz(*x['e'])) / 2) for x in m]
facts['merge'] = dict(pairs=len(m), west_in_box=sum(bool(inbox(x['w'])[0]) for x in m), east_in_box=sum(bool(inbox(x['e'])[0]) for x in m),
                      both_in_box=sum(bool(inbox(x['both'])[0]) for x in m), median_km_to_halfway=int(np.median(mid)), rows=m)
facts['again'] = tw['again']
facts['split'] = tw['split']
facts['small'] = tw['small']
facts['share'] = dict(west='Baltimore', east='Liverpool', rows=tw['share'])
# the newer machine that reads the words in front of the name
HOME = dict(Plymouth=dict(west=(41.96, -70.67), east=(50.37, -4.14)), Birmingham=dict(west=(33.52, -86.80), east=(52.48, -1.90)),
            Cambridge=dict(west=(42.37, -71.11), east=(52.21, 0.12)), Worcester=dict(west=(42.26, -71.80), east=(52.19, -2.22)),
            Newport=dict(west=(41.49, -71.31), east=(51.59, -3.00)), Portsmouth=dict(west=(36.84, -76.30), east=(50.80, -1.09)),
            Durham=dict(west=(35.99, -78.90), east=(54.78, -1.58)), Manchester=dict(west=(42.99, -71.46), east=(53.48, -2.24)),
            Georgia=dict(west=(32.17, -82.90), east=(42.32, 43.36)), Athens=dict(west=(33.96, -83.38), east=(37.98, 23.73)))
ctx = json.loads((ROOT / 'sentence-bert-large-cased.json').read_text())
li = ctx['layers'].index(20)
out = {}
for n in dict.fromkeys(a for a, _ in ctx['tw']):
    row = {}
    for side in ('west', 'east'):
        sel = [i for i, (a, b) in enumerate(ctx['tw']) if a == n and b == side]
        if not sel:
            continue
        q = xyz(*np.array(ctx['where'][li])[sel].T)
        q0 = xyz(*np.array(ctx['where'][0])[sel].T)
        home = {k: xyz(*HOME[n][k]) for k in ('west', 'east')}
        other = 'east' if side == 'west' else 'west'
        row[side] = dict(n=len(sel), at=np.round(np.median(np.array(ctx['where'][li])[sel], 0), 1).tolist(),
                         at_layer0=np.round(np.median(np.array(ctx['where'][0])[sel], 0), 1).tolist(),
                         right_side=round(float((km(q, home[side]) < km(q, home[other])).mean()), 2),
                         median_km_home=int(np.median(km(q, home[side]))),
                         spread_layer0_km=int(km(q0, q0.mean(0)).max()))
    out[n] = row
# every mention of Plymouth, so that the film draws the real cloud and never an invented one
pm = []
for i, (n, side) in enumerate(ctx['tw']):
    if n != 'Plymouth':
        continue
    q = xyz(*ctx['where'][li][i])
    pm.append(dict(side=side, at=ctx['where'][li][i], at_layer0=ctx['where'][0][i],
                   km_home=int(km(q, xyz(*HOME['Plymouth'][side]))), text=ctx['texts'][i][0][-90:]))
q0 = read('Plymouth')
facts.setdefault('plymouth', {})['static'] = dict(at=np.round(ll(q0), 1).tolist(), km_land=to_land(q0),
    km_devon=int(km(q0, xyz(*HOME['Plymouth']['east']))), km_massachusetts=int(km(q0, xyz(*HOME['Plymouth']['west']))),
    km_minnesota=int(km(q0, xyz(45.01, -93.46))), note='the largest place named Plymouth in the United States is in Minnesota; the film uses Devon and Massachusetts, which is what twins.py and sentence.py split on')
# The film shows the last words of two mentions only. The others have no text here: they are from articles of Wikipedia that are not named.
nearest = [min((m for m in pm if m['side'] == side), key=lambda m: m['km_home']) for side in ('west', 'east')]
for m in pm:
    m['text'] = m['text'] if any(m is n for n in nearest) else ''
facts['plymouth']['mentions'] = pm
for side in ('west', 'east'):
    d = np.sort([m['km_home'] for m in pm if m['side'] == side])
    facts['plymouth'][side] = dict(n=len(d), best=int(d[0]), quartile=int(d[len(d) // 4]), median=int(d[len(d) // 2]))
hero = {h: dict(layer0=ctx['hero_where'][0][i], layer20=ctx['hero_where'][li][i]) for i, (h, _) in enumerate(ctx['hero'])}
facts['context'] = dict(model='google-bert/bert-large-cased', layers=ctx['layers'], r2=ctx['r2'], median_km=ctx['median'],
                        layer_shown=20, mentions_each=60, names=out, hero=hero)
# words that stand near Plymouth in the numbers
for w in ('Plymouth', 'Birmingham', 'Worcester'):
    s = U @ U[index[w]]
    facts.setdefault('neighbours', {})[w] = [vocab[i] for i in np.argsort(-s)[1:11]]
# every city that the ruler places, for the shot where the world comes up
facts['cities_at'] = [[c['name'], round(float(ll(P[i])[0]), 2), round(float(ll(P[i])[1]), 2), int(err[i])] for i, c in enumerate(cities)]
(HERE / 'facts.json').write_text(json.dumps(facts, indent=1) + '\n')
# the way of the words while the machine reads
snaps = np.load(ROOT / 'snaps-plain.npy')
cuts = np.load(ROOT / 'cuts-plain.npy')
watch = json.loads((ROOT / 'watch-plain.json').read_text())
pick = [w for w in [c['name'] for c in cities][:180] + [t['name'] for t in two][:40] if w in watch]
rows = {}
for w in pick:
    v = snaps[:, watch.index(w)]
    v = v / np.maximum(1e-9, np.linalg.norm(v, axis=1, keepdims=True))
    rows[w] = np.round(ll((v - mx) @ W + my), 2).tolist()
(HERE / 'tracks.json').write_text(json.dumps(dict(words_read=cuts.tolist(), note='the same ruler at every moment', where=rows)) + '\n')
print(json.dumps({k: v for k, v in facts.items() if k not in ('two_homes', 'merge', 'split', 'context', 'neighbours')}, indent=1))
print('two homes', facts['two_homes']['n'], 'in the water', facts['two_homes']['in_box'], 'median km to the nearer home', facts['two_homes']['median_km_to_nearer_home'],
      'to halfway', facts['two_homes']['median_km_to_halfway'], 'to land', [t['km_land'] for t in two])
print([(t['name'], t['count'], t['at'], t['km_gb'], t['km_us'], t['in_box']) for t in two])
print('merge', {k: v for k, v in facts['merge'].items() if k != 'rows'})
print('context layer 20', {n: {s: (r[s]['at'], r[s]['right_side'], r[s]['median_km_home'], r[s]['spread_layer0_km']) for s in r} for n, r in out.items()})
print('hero', {k: v for k, v in list(hero.items())[:8]})
print('plymouth static', facts['plymouth']['static'])
print('plymouth', {k: v for k, v in facts['plymouth'].items() if k != 'mentions'})
print('tracks', len(rows), 'words,', len(cuts), 'moments')
