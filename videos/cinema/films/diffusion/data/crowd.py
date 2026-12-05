#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
# Real drawings for the shots with other hands: base64 of 784 bytes each (ink 0 to 255, row by row). Adds to facts.json.
# Not chosen: the first rows after the ten, the first rows of half B, the first flowers and fish.
import base64, json, os
import numpy as np

H = os.path.expanduser('~/.cache/leetllm-cinema/diffusion/data/')
doc = json.load(open('facts.json'))
pick = {'cat_A': ('cat', 10, 130), 'cat_B': ('cat', 60000, 60120), 'flower': ('flower', 0, 60), 'fish': ('fish', 0, 60)}
doc['runs']['crowd'] = {k: {'first_row': a, 'drawings': [base64.b64encode(x.tobytes()).decode() for x in np.array(np.load(H + f'{w}.npy', mmap_mode='r')[a:b])]} for k, (w, a, b) in pick.items()}
json.dump(doc, open('facts.json', 'w'), separators=(',', ':'))

h = doc['runs']['hero']
L = lambda v: (np.array(v) / 100 * 0.33 + 0.17 > 0.5).reshape(28, 28)
cat, fish, flower = L(h['A_window'][-1]), L(h['fish_window'][-1]), L(h['flower_window'][-1])
print('fish line on the cat line', (fish & cat).sum() / fish.sum(), 'right half', (fish & cat)[:, 14:].sum() / fish[:, 14:].sum(), 'left', (fish & cat)[:, :14].sum() / fish[:, :14].sum(), 'flower', (flower & cat).sum() / flower.sum(), 'by luck', cat.mean())
