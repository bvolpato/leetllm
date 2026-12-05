#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""The feed-forward network of layer 1 for Robin, in the film sentence.
In GPT-2 small a layer has 3,072 patterns (the rows of c_fc, 768 numbers each) and 3,072 lists (the rows of c_proj). Pattern i fits when
the product of the vector (after the layer norm) with the pattern, plus its threshold (c_fc.bias), is over zero. What it adds to the vector
is GELU(of that number) times its list; a pattern that does not fit (under zero) adds nearly nothing.
Writes patterns.json: how many fit, what the fitting ones alone do to the reading, and the single ones that matter for Hood."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from gpt2 import *
import torch.nn.functional as NF

text = "Everyone loves the comedian Robin"
ids = enc(text)
B = T.h[0]
H = {}
h = B.ln_2.register_forward_hook(lambda m, i, o: H.__setitem__("x", o[0].detach()))          # the input of the step (after the norm)
h2 = B.mlp.register_forward_hook(lambda m, i, o: H.__setitem__("y", o[0].detach()))          # its result
o = run(ids)
h.remove(); h2.remove()
x = H["x"][-1]; y = H["y"][-1]                                                             # the last token, Robin
W, b = B.mlp.c_fc.weight, B.mlp.c_fc.bias                                                  # 768 x 3072, 3072 (Conv1D keeps them this way round)
V, c = B.mlp.c_proj.weight, B.mlp.c_proj.bias                                              # 3072 x 768, 768
fit = x @ W + b                                                                             # one number for each pattern: over zero = it fits
act = NF.gelu(fit, approximate="tanh")
out = act @ V + c
assert torch.allclose(out, y, atol=1e-4), float((out - y).abs().max())                      # our sum is the result of the model
mid = o.hidden_states[0][0, -1] + (T.h[0].attn(T.h[0].ln_1(o.hidden_states[0]))[0][0, -1])   # vector after the attention of layer 1
read = lambda v: top(model.lm_head(T.ln_f(v)).softmax(-1), 4)
pos = fit > 0
R = {"sentence": text, "patterns in a layer": int(W.shape[1]), "list of each pattern": int(W.shape[0]),
     "patterns that fit (over zero), Robin": int(pos.sum()),
     "patterns that fit, the other four tokens": [int((( H["x"][i] @ W + b) > 0).sum()) for i in range(4)],
     "reading before the step (after attention)": read(mid), "reading after the step": read(mid + y),
     "only the patterns that fit (the others set to zero, the constant c stays)": read(mid + act * pos @ V + c),
     "how much of the result they give, of the length": round(float((act * pos @ V).norm() / (act @ V).norm()), 3),
     "what the patterns that do not fit add, of the length": round(float((act * (~pos) @ V).norm() / (act @ V).norm()), 3)}
# which patterns give Hood: the reading without one pattern at a time (its list taken away)
hood, robin = one(" Hood"), one(" Robin")
base = model.lm_head(T.ln_f(mid + y)).softmax(-1)
probs = model.lm_head(T.ln_f(mid + y - act[:, None] * V)).softmax(-1)                        # row i: the reading without pattern i
drop = probs[:, hood] - base[hood]
idx = drop.argsort()
R["Hood with all"] = pc(base[hood])
R["the patterns whose list gives most of Hood (Hood without it, in percent)"] = [{"pattern": int(i), "fits with": round(float(fit[i]), 2), "Hood without it": pc(probs[i, hood]), "adds": round(float(act[i]), 2)} for i in idx[:12]]
# the strongest, and how many of them are needed for Hood to be first
order = (act * pos * V.norm(dim=1)).argsort(descending=True)
R["strongest patterns, number first: percent of Hood with only the n strongest that fit"] = {str(n): [(t["token"], round(t["percent"], 1)) for t in read(mid + act[order[:n]] @ V[order[:n]] + c)] for n in (1, 2, 3, 5, 10, 20, 50, 100)}
R["without the n strongest that fit"] = {str(n): [(t["token"], round(t["percent"], 1)) for t in read(mid + y - act[order[:n]] @ V[order[:n]])] for n in (1, 2, 3, 5, 10, 20, 50)}
# without the sentence: what the model itself guesses after Robin alone, and the step on its start vector
R["Robin alone after the start of a text: next token"] = top(last(enc("<|endoftext|> Robin")), 4)
s = o.hidden_states[0][0, -1]
fs = (T.h[0].mlp(B.ln_2(s[None, None]))[0, 0])
R["the step of layer 1 on the start vector of Robin alone (no attention)"] = read(s + fs)
top_fit = fit.argsort(descending=True)[:5]
R["best fitting patterns (index, product plus threshold)"] = [(int(i), round(float(fit[i]), 2)) for i in top_fit]
R["all activations, sorted, over zero (for the 3,072 lights)"] = [round(float(v), 2) for v in fit[pos].sort(descending=True).values[:400]]
R["only the patterns that do not fit (their small part stays, the others set to zero)"] = read(mid + act * (~pos) @ V + c)
R["the 3,072 lights: fit of each pattern with Robin after attention (index order, over zero = the light is on)"] = [round(float(v), 2) for v in fit]
R["sign of the light of each pattern (index of the patterns that fit)"] = [int(i) for i in pos.nonzero().flatten()]
Path(__file__).with_suffix(".json").write_text(json.dumps(R, indent=1, ensure_ascii=False))
for k, v in R.items():
    if not k.startswith(("all activ", "sign of")): print(k, ":", v)
