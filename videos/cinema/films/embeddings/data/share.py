#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy", "numba"]
# ///
"""The share experiment of twins.py for the pair that the voice names: Nashville and Amsterdam under one name.

The world is held still, as in twins.py, and the rule is the same: 3,000 sentences, of which 0, 10, ... 100 percent are from
Nashville. A part of the sentences is drawn one time, in one order, so a step adds sentences and takes others away. Both cities
are left out of the ruler. Three seeds; the film shows the first one.
"""
import json, pathlib
import numpy as np
HERE = pathlib.Path(__file__).parent
code = (HERE / 'twins.py').read_text()
code = code[:code.index("res = {}\nrng = np.random.default_rng(3)")]
exec(compile(code, 'twins.py', 'exec'))
W0, E0 = 'Nashville', 'Amsterdam'
names = [c['name'] for c in cities]
iw, ie = names.index(W0), names.index(E0)
sel = np.ones(len(cities), bool)
sel[[iw, ie]] = False
g = fit(sel)
out = dict(west=W0, east=E0, sentences=3000, home=dict(west=[cities[iw]['lat'], cities[iw]['lon']], east=[cities[ie]['lat'], cities[ie]['lon']]), seeds=[])
for seed in (31, 32, 33):
    rng = np.random.default_rng(seed)
    a, b = rng.permutation(name_at(W0)), rng.permutation(name_at(E0))
    rows = []
    for s in np.linspace(0, 1, 11):
        k = round(3000 * s)
        rows.append(dict(west=round(float(s), 1), at=ll(g(place(np.concatenate([a[:k], b[:3000 - k]]), seed)))))
    out['seeds'].append(dict(seed=seed, counts=[int(len(a)), int(len(b))], rows=rows))
    print(seed, [r['at'] for r in rows], flush=True)
(HERE / 'share.json').write_text(json.dumps(out))
