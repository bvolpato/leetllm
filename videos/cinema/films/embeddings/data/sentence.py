#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "torch", "transformers>=4.51", "pyarrow"]
# ///
"""Step 4. A newer machine reads the words around the name. Where is the name after that?

BERT (bert-large-cased) reads pieces of Wikipedia with the name of a city in them: up to 220 characters in front of the name
and 160 behind it. So it can also read what follows the name, such as "Plymouth, England". For each second layer: one ridge
ruler from the state at the last piece of the name to the point of the city on the globe, fitted on cities of one home only
(697 cities, 3,471 mentions, five folds over the cities). Then the same ruler reads ten names with two homes, 60 mentions for
each side. The side is taken from word counts of the whole article, so some mentions are on the wrong list (Plymouth gin, the
car, a football club). It is never taken from the result.

Tried before this and not used: Qwen2.5-1.5B and Qwen3-4B, which read only the words in front of the name. They move Plymouth
the right way, but with Qwen3-4B the Devon mentions of Plymouth stay half way (about 50 N, 34 W at layer 28, 72 percent on the right side).
"""
import json, os, pathlib, re, sys, time, unicodedata
os.environ['HF_HOME'] = str(pathlib.Path.home() / '.cache/leetllm-cinema/embeddings/hf')
import numpy as np, pyarrow.parquet as pq, torch
from transformers import AutoModel, AutoTokenizer

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
NAME = sys.argv[1] if len(sys.argv) > 1 else 'google-bert/bert-large-cased'
t0 = time.time()
cities = [c for c in sorted(json.loads((ROOT / 'cities.json').read_text()), key=lambda c: -c['count']) if c['place'] >= 0.25][:700]
SIDES = {'Plymouth': (['Massachusetts'], ['Devon', 'England'], (41.96, -70.67), (50.37, -4.14)),
         'Birmingham': (['Alabama'], ['England', 'Midlands'], (33.52, -86.81), (52.48, -1.90)),
         'Cambridge': (['Massachusetts', 'Harvard'], ['England', 'English'], (42.37, -71.11), (52.20, 0.12)),
         'Worcester': (['Massachusetts'], ['England', 'Worcestershire'], (42.26, -71.80), (52.19, -2.22)),
         'Portsmouth': (['Virginia', 'Ohio', 'New Hampshire'], ['England', 'Royal Navy'], (36.84, -76.30), (50.80, -1.09)),
         'Newport': (['Rhode Island', 'Virginia'], ['Wales', 'England'], (41.49, -71.31), (51.58, -3.00)),
         'Durham': (['North Carolina'], ['England', 'Northumberland'], (35.99, -78.90), (54.78, -1.58)),
         'Manchester': (['New Hampshire', 'Connecticut'], ['England', 'Lancashire'], (42.99, -71.46), (53.48, -2.24)),
         'Georgia': (['Atlanta', 'Savannah', 'Florida'], ['Tbilisi', 'Soviet', 'Russia'], (33.75, -84.39), (41.69, 44.80)),
         'Athens': (['Alabama', 'Ohio', 'Atlanta'], ['Greece', 'Greek'], (33.96, -83.38), (37.98, 23.73))}
key = {c['name'].replace('_', ' '): i for i, c in enumerate(cities)}
pat = re.compile(r'\b(' + '|'.join(sorted(map(re.escape, key), key=len, reverse=True)) + r')\b')
rng = np.random.default_rng(0)
one = {k: [] for k in key}
two = {k: {'west': [], 'east': []} for k in SIDES}
for shard in (0, 1):
    f = pq.ParquetFile(ROOT / f'dl-wiki/wiki-{shard:02d}.parquet')
    for gi in range(f.num_row_groups):
        tb = f.read_row_group(gi, columns=['text'])
        for ai, x in enumerate(tb.column('text')):
            s = unicodedata.normalize('NFKD', x.as_py()).encode('ascii', 'ignore').decode()
            for n, (w, e, _, _) in SIDES.items():
                if n in s:
                    a, b = sum(s.count(q) for q in w), sum(s.count(q) for q in e)
                    side = 'west' if a > b else 'east' if b > a else None
                    if side and len(two[n][side]) < 400:
                        ps = [m.end() for m in re.finditer(r'\b' + n + r'\b', s) if m.start() > 40]
                        if ps:
                            p = ps[int(rng.integers(len(ps)))]
                            two[n][side].append((s[max(0, p - 220):p].split(' ', 1)[-1], s[p:p + 160].rsplit(' ', 1)[0]))
            if ai % 12 == 0:
                seen = set()
                for m in pat.finditer(s):
                    if m.group() not in seen and m.start() > 40 and len(one[m.group()]) < 12:
                        seen.add(m.group())
                        one[m.group()].append((s[max(0, m.end() - 220):m.end()].split(' ', 1)[-1], s[m.end():m.end() + 160].rsplit(' ', 1)[0]))
texts, owner = [], []
for k, i in key.items():
    for t in [one[k][j] for j in rng.permutation(len(one[k]))[:5]]:
        texts.append(t)
        owner.append(i)
owner = np.array(owner)
tw = [(n, s, t) for n in two for s in two[n] for t in [two[n][s][j] for j in rng.permutation(len(two[n][s]))[:60]]]
print(len(texts), 'mentions of', len(set(owner)), 'cities;', len(tw), 'of two homes', round(time.time() - t0), 's', flush=True)
HERO = [(h, '.') for h in ['The Pilgrims landed at Plymouth', 'Francis Drake sailed from Plymouth', 'Francis Drake landed at Plymouth', 'The Pilgrims sailed from Plymouth', 'They met in Plymouth', 'She was born in Plymouth',
        'The ship landed at Plymouth', 'The Mayflower sailed from Plymouth', 'The Mayflower landed at Plymouth', 'The first Thanksgiving was held at Plymouth', 'The Spanish Armada was seen from Plymouth',
        'Captain Cook sailed from Plymouth', 'In the autumn of 1620 the Mayflower sailed from Plymouth', 'In the winter of 1620 the Mayflower landed at Plymouth',
        'In November 1620, after ten weeks at sea, the Pilgrims came ashore and built their first houses at Plymouth', 'In 1588, when the Spanish Armada was seen, Francis Drake finished his game of bowls on the green at Plymouth',
        'From Boston he drove to Plymouth', 'From London he drove to Plymouth', 'In Devon they met in Plymouth', 'In Massachusetts they met in Plymouth',
        'Black Sabbath was formed in Birmingham', 'Martin Luther King was jailed in Birmingham', 'They met in Birmingham', 'Stalin was born in Georgia', 'Martin Luther King was born in Georgia', 'They met in Georgia']]
tk = AutoTokenizer.from_pretrained(NAME)
model = AutoModel.from_pretrained(NAME, dtype=torch.float16).to('mps').eval()
LAYERS = list(range(0, model.config.num_hidden_layers + 1, 1 if model.config.num_hidden_layers < 14 else 2))


def states(tx, bs=48):
    order = np.argsort([len(t[0]) + len(t[1]) for t in tx])
    out = np.zeros((len(tx), len(LAYERS), model.config.hidden_size), np.float32)
    for i in range(0, len(tx), bs):
        ids = order[i:i + bs]
        enc = tk([tx[j][0] + tx[j][1] for j in ids], return_tensors='pt', padding=True, padding_side='right', return_offsets_mapping=True); off = enc.pop('offset_mapping').numpy(); enc = enc.to('mps')
        with torch.no_grad():
            h = model(**enc, output_hidden_states=True).hidden_states
        last = torch.tensor([max(k for k in range(off.shape[1]) if off[r, k, 1] > off[r, k, 0] and off[r, k, 1] <= len(tx[j][0])) for r, j in enumerate(ids)])
        out[ids] = torch.stack([h[l][torch.arange(len(last)), last] for l in LAYERS], 1).float().cpu().numpy()
    return out


S, Q, H = states(texts), states([t for _, _, t in tw]), states(HERO)
print('states', S.shape, Q.shape, round(time.time() - t0), 's', flush=True)
xyz = lambda la, lo: np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)
Yc = xyz(np.radians([c['lat'] for c in cities]), np.radians([c['lon'] for c in cities])).astype(np.float32)
Y = Yc[owner]


def ll(p):
    p = p / np.linalg.norm(p, axis=-1, keepdims=True)
    return np.stack([np.degrees(np.arcsin(p[..., 2])), np.degrees(np.arctan2(p[..., 1], p[..., 0]))], -1)


def km(a, b):
    a = a / np.linalg.norm(a, axis=-1, keepdims=True); b = b / np.linalg.norm(b, axis=-1, keepdims=True)
    return 6371 * np.arccos(np.clip((a * b).sum(-1), -1, 1))


def ridge(X, Yt, lam):
    mx, my = X.mean(0), Yt.mean(0)
    M = torch.tensor(X - mx).double()
    G = M.T @ M
    d = G.shape[0]
    W = torch.linalg.solve(G + lam * torch.trace(G) / d * torch.eye(d, dtype=torch.float64), M.T @ torch.tensor(Yt - my).double())
    return W.numpy(), mx, my


fold = np.random.default_rng(1).permutation(len(cities))[owner] % 5
out = dict(model=NAME, mentions=len(texts), cities=len(set(owner.tolist())), layers=LAYERS, hero=HERO, tw=[[n, s] for n, s, _ in tw], texts=[t for _, _, t in tw], r2=[], median=[], where=[], hero_where=[])
for li, l in enumerate(LAYERS):
    X = S[:, li]
    P = np.zeros_like(Y)
    for k in range(5):
        W, mx, my = ridge(X[fold != k], Y[fold != k], 1.0)
        P[fold == k] = (X[fold == k] - mx) @ W + my
    r2 = 1 - ((P - Y) ** 2).sum() / ((Y - Y.mean(0)) ** 2).sum()
    W, mx, my = ridge(X, Y, 1.0)
    q, h = (Q[:, li] - mx) @ W + my, (H[:, li] - mx) @ W + my
    out['r2'].append(round(float(r2), 3)); out['median'].append(int(np.median(km(P, Y))))
    out['where'].append(np.round(ll(q), 1).tolist()); out['hero_where'].append(np.round(ll(h), 1).tolist())
    print('\nlayer', l, 'R2', out['r2'][-1], 'median km', out['median'][-1])
    for n in SIDES:
        home = {'west': xyz(*np.radians(SIDES[n][2])), 'east': xyz(*np.radians(SIDES[n][3]))}
        row = []
        for s in ('west', 'east'):
            m = np.array([a == n and b == s for a, b, _ in tw])
            if m.sum() == 0:
                continue
            right = (km(q[m], home[s]) < km(q[m], home['east' if s == 'west' else 'west'])).mean()
            row.append((s, int(m.sum()), np.round(np.median(ll(q[m]), 0)).astype(int).tolist(), 'right side', round(float(right), 2), 'median km', int(np.median(km(q[m], home[s])))))
        print('  ', n, row)
    print('  ', {e[0]: tuple(int(round(v)) for v in w) for e, w in zip(HERO, out['hero_where'][-1])}, flush=True)
json.dump(out, open(ROOT / f"sentence-{NAME.split('/')[-1]}.json", 'w'))
print(round(time.time() - t0), 's')
