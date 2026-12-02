#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""The two controls of the main run. `seed1`: race.py seed1 "0,0" --rounds 30 --seed 1. `nosooner`: race.py nosooner "0,0"
--rounds 30 --sooner 0 (seed 0, the judge does not care about time; nothing else differs from `one`). Reads the folder of the
runs (argument), writes controls.json."""
import json, os, sys, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); runs = os.path.expanduser(sys.argv[1])
G = np.array([[-30., 420.], [30., 420.]])
def between(e, p):
    e = np.array(e, float); a, b, q = G[0] - e, G[1] - e, p - e
    cr = lambda u, v: u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
    s = np.sign(cr(b, a)); return (s * cr(b, q) > 0) & (s * cr(q, a) > 0)
out = {}
for n in ('one', 'seed1', 'nosooner'):
    d = json.load(open(f'{runs}/{n}.json')); z = np.load(f'{runs}/{n}.npz')
    R = d['rounds']; L = d['log'][:25]; best = max(range(25), key=lambda i: L[i][0])
    out[n] = dict(seed=d['seed'], nights=[dict(night=r['round'], bell=r['bell'], finished=r['finished'], seconds=r['record'], metersOut=round(r['out'], 1)) for r in R],
        firstNightBest=dict(races=256 * (best + 1), finished=L[best][0], bell=L[best][1]),
        firstBatchWithNobody=next((256 * (i + 1) for i, x in enumerate(L) if x[0] == 0), None),
        nightsFasterInARow=next(i for i in range(len(R) - 1) if not R[i + 1]['record'] < R[i]['record']),
        nightsWithHalfFinished=sum(r['finished'] >= .5 for r in R[1:]), metersOutRange=[round(min(r['out'] for r in R[1:]), 1), round(max(r['out'] for r in R[1:]), 1)])
    for m in (25, 26, 28):
        e = z[f'end{m}'][:100]; lit = z[f'lit{m}'][:100]
        out[n][f'stepsNight{m}'] = [int((between((-.8 * k, 0), e) & lit).sum()) for k in range(12)]
    print(n, {k: v for k, v in out[n].items() if k != 'nights'})
json.dump(out, open(f'{here}/controls.json', 'w'), indent=1)
