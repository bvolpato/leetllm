#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
# Do the two halves share a drawing? Byte for byte, for each word. Adds to facts.json. (No network, so no import of net.py.)
import json, os
import numpy as np

H = os.path.expanduser('~/.cache/leetllm-cinema/diffusion/data/')
doc, out = json.load(open('facts.json')), {}
for w in ('cat', 'flower', 'fish'):
    X = np.array(np.load(H + f'{w}.npy', mmap_mode='r')[:120000])
    a = {x.tobytes(): i for i, x in enumerate(X[:60000])}
    both = [[a[x.tobytes()], 60000 + i] for i, x in enumerate(X[60000:]) if x.tobytes() in a]
    out[w] = {'in_both_halves': len(both), 'rows': both}
doc['facts']['piles'] = out
json.dump(doc, open('facts.json', 'w'), separators=(',', ':'))
print(out)
