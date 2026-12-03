#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Capture both steps of each decoder block before the final normalization."""
import json
import sys
from pathlib import Path

import torch

folder = Path(__file__).resolve().parent
sys.path.insert(0, str(folder.parent / 'transformer-2/data'))
from gpt2 import T, model, run, after, top, enc, tokens, REV

def trace(clue):
    ids = enc('Everyone loves the ' + clue + ' Robin')
    out = run(ids)
    x = out.hidden_states[0]
    panels = [x[0]]
    for i, block in enumerate(T.h):
        y = x + block.attn(block.ln_1(x))[0]
        if i == 0:
            acts = block.mlp.act(block.mlp.c_fc(block.ln_2(y)))[0,-1]
            observed = block.mlp(block.ln_2(y))[0,-1]
            assert torch.allclose(acts @ block.mlp.c_proj.weight + block.mlp.c_proj.bias, observed, atol=1e-4)
        x = y + block.mlp(block.ln_2(y))
        assert torch.allclose(T.ln_f(x) if i==11 else x, out.hidden_states[i+1], atol=1e-4)
        panels.extend([y[0], x[0]])
    return dict(words=tokens(ids), states=panels, acts=acts, signs=[top(after(out,i),1)[0] for i in range(13)])

a, b = trace('comedian'), trace('outlaw')
assert torch.equal(a['states'][0][-1],b['states'][0][-1])
assert not torch.allclose(a['states'][1][-1],b['states'][1][-1])
assert a['signs'][6]['token']==' Hood'
assert [r['signs'][12]['token'] for r in (a,b)]==[' Williams',' Hood']
v,w = a['acts'],b['acts']
valid=(v>0) & (w>0)
ids=torch.where(valid)[0][(v[valid]-w[valid]).argsort(descending=True)]
print([(int(i),float(v[i]),float(w[i])) for i in ids[:9]])
i=int(ids[0])
print('Outputs',[(r['words'],r['signs'][-1]) for r in (a,b)])

def vec(x):
    return [round(float(z),6) for z in x]

def record(r):
    return dict(panels=[[vec(q) for q in row] for row in r['states']],
                words=[s.strip() for s in r['words']],
                signs=r['signs'], dial=float(r['acts'][i]))

weights=T.h[0].mlp.c_proj.weight[i]
print('Example extremes',float(weights.min()),float(weights.max()))
result=dict(rev=REV,unit=i,effect=vec(weights),comedian=record(a),outlaw=record(b))
(folder/'trace.json').write_text(json.dumps(result, separators=(',',':'))+'\n')
