#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the amber cells: what attention puts into the vector of Robin that comes from comedian (the part of token 4 in the sum of attention,
all 12 heads), in each layer, and added up from layer 1 to each layer. The parts of all tokens and the bias add up to what attention
gives. Written by the director. Writes comedian.json."""
import json
from pathlib import Path
import torch
from gpt2 import T, enc, run

D = Path(__file__).parent
ids, vs = enc("Everyone loves the comedian Robin"), {}
hooks = []
for l in range(12):
    hooks.append(T.h[l].attn.register_forward_hook(lambda m, i, o, l=l: vs.__setitem__(l, (i[0] if i else None, o[0][0, -1].clone()))))
    hooks.append(T.h[l].ln_1.register_forward_hook(lambda m, i, o, l=l: vs.__setitem__(("ln", l), o[0].clone())))
o = run(ids, output_attentions=True)
[h.remove() for h in hooks]
total, out, share = torch.zeros(768), [], []
for l in range(12):
    a, x = T.h[l].attn, vs[("ln", l)]
    v = a.c_attn(x[None])[0].split(768, dim=-1)[2].reshape(5, 12, 64)       # token, head, 64
    w = o.attentions[l][0, :, 4]                                             # head, token
    part = torch.stack([(w[:, k, None] * v[k]).reshape(768) @ a.c_proj.weight for k in range(5)])
    assert float((part.sum(0) + a.c_proj.bias - vs[l][1]).abs().max()) < 1e-3, l
    total = total + part[3]
    out.append([round(float(q), 4) for q in total]); share.append(round(float(part[3].norm() / part.norm(dim=-1).sum()) * 100, 1))
first = out[0]
order = sorted(range(768), key=lambda i: -abs(first[i]))
(D / "comedian.json").write_text(json.dumps({"added up, layer 1 to 12": out, "part of the length, percent": share}))
print("largest in layer 1:", [(i, first[i]) for i in order[:8]], "length", float(torch.tensor(first).norm()), share)
print("cells with half of the squares:", next(n for n in range(1, 769) if sum(first[i] ** 2 for i in order[:n]) > 0.5 * sum(q * q for q in first)))
