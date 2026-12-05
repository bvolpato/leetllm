#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""One number at a time. Is there one number in the machine that is high for the Golden Gate Bridge and only for it?
The same two lists as in name.py. First the 2,560 numbers of the state, then all 348,160 neurons (34 layers of 10,240).
Then: what else makes the best neuron jump, in 150,000 tokens of the texts that came with the dictionary. Writes float.json."""
import ast, json, re
import wires as w
import torch
tok, model, L, W = w.load()
src = (w.HERE / "name.py").read_text()
NAMED = ast.literal_eval(re.search(r"NAMED = (\{.*?\})\n", src, re.S).group(1))
OTHER = ast.literal_eval(re.search(r"OTHER = (\[.*?\])\nNAMELESS", src, re.S).group(1))
N_ = model.config.text_config.intermediate_size if hasattr(model.config, "text_config") else 10240


def neurons(ids, keep=None):
    got = {}
    hs = [l.mlp.down_proj.register_forward_pre_hook(lambda m, i, k=k: got.__setitem__(k, i[0].float() if keep is None else i[0][..., keep[1]].float() if k == keep[0] else None)) for k, l in enumerate(L)]
    try:
        model(input_ids=ids)
    finally:
        [h.remove() for h in hs]
    return got


def numbers(t):
    x, _ = w.state(t)
    g = neurons(tok(t, return_tensors="pt").input_ids.to(w.DEV))
    return x[1:].max(0).values.cpu(), (-x[1:]).max(0).values.cpu(), torch.stack([g[k][0, 1:].max(0).values for k in range(len(L))]).flatten().cpu(), torch.stack([(-g[k][0, 1:]).max(0).values for k in range(len(L))]).flatten().cpu()


A = [numbers(t) for t in NAMED.values()]
B = [numbers(t) for t in OTHER]
out = {}
for name, q in (("numbers of the state, up", 0), ("numbers of the state, down", 1), ("neurons, up", 2), ("neurons, down", 3)):
    P, N = torch.stack([a[q] for a in A]), torch.stack([b[q] for b in B])
    margin = P.min(0).values - N.max(0).values
    i = int(margin.argmax())
    out[name] = {"of": P.shape[1], "higherForEachBridgeThanForAnythingElse": int((margin > 0).sum()), "best": i, "bridge": [round(float(v), 2) for v in P[:, i]], "other": [round(float(v), 2) for v in N[:, i]]}
    print(name, out[name], flush=True)
S = torch.stack([a[2] for a in A]).min(0).values - torch.stack([b[2] for b in B]).max(0).values
best = int(S.argmax())
layer, nid = best // N_, best % N_
T = w.scope("tokens")
g = torch.Generator().manual_seed(3)
seqs = torch.randperm(T.get_shape()[0], generator=g)[:300].sort().values.tolist()
found = []
for s in seqs:
    ids = T[s:s + 1].long()
    if (ids == 0).any():
        ids = ids[:, : int((ids[0] == 0).float().argmax())] if (ids[0] == 0).float().argmax() > 8 else ids
    v = neurons(ids.to(w.DEV), (layer, nid))[layer][0].cpu()
    v[0] = -9
    p = int(v.argmax())
    found.append((float(v[p]), s, p, tok.decode(ids[0, max(0, p - 12): p + 1]), tok.decode(ids[0, p:p + 1])))
found.sort(reverse=True)
out["bestNeuron"] = {"layer": layer, "neuron": nid, "tokensRead": 300 * 512, "jumpsMostAt": [{"value": round(a, 2), "token": t, "text": x} for a, _, _, x, t in found[:16]]}
(w.HERE / "float.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
for r in out["bestNeuron"]["jumpsMostAt"]:
    print(r["value"], repr(r["text"][-70:]))
