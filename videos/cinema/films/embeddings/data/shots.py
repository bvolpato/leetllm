#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""What the pictures need beside facts.json, from the same runs:

- the fold of each of the 1,682 cities (the boards come up in ten waves, one for each ruler that never saw them), its country
- the 200 numbers of the word Plymouth, which are on the back of its board
- the 120 mentions with a short piece of their sentence

It imports nothing of the film, and it asserts that the places are the places of facts.json.
"""
import json, pathlib
import numpy as np
ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
HERE = pathlib.Path(__file__).parent
facts = json.loads((HERE / 'facts.json').read_text())
vocab = (ROOT / 'vocab-plain.txt').read_text().split('\n')
index = {w: i for i, w in enumerate(vocab)}
A = np.load(ROOT / 'vec-plain.npy', mmap_mode='r')
cnt = np.load(ROOT / 'cnt-plain.npy')
cities = [c for c in json.loads((ROOT / 'cities.json').read_text()) if c['place'] >= 0.25 and cnt[index[c['name']]] >= 100]
fold = np.random.default_rng(0).permutation(len(cities)) % 10
assert [c['name'] for c in cities] == [c[0] for c in facts['cities_at']]
v = np.array(A[index['Plymouth']])
inb = lambda la, lo: 30 < la < 64 and -58 < lo < -12
gb = [i for i, c in enumerate(cities) if c['cc'] == 'GB']
at_sea = [i for i in gb if inb(*facts['cities_at'][i][1:3])]
print(len(gb), 'British cities of one home,', len(at_sea), 'in the box', round(len(at_sea) / len(gb), 3))
out = dict(fold=[int(x) for x in fold], cc=[c['cc'] for c in cities], plymouth=[round(float(x), 2) for x in v], british=len(gb), british_in_box=len(at_sea))
(HERE / 'shots.json').write_text(json.dumps(out))
m = facts['plymouth']['mentions']
print(len(m), sum(inb(*x['at']) for x in m), 'mentions in the box')
for side in ('west', 'east'):
    print(side, sorted([(x['km_home'], x['text'][-90:].replace('\n', ' ')) for x in m if x['side'] == side])[:6])
