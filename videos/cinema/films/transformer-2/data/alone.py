#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""(1) What the model says with Robin alone, in four forms: ' Robin' (the token of the film, alone, at place 1), 'Robin' (no space), and each
with the start-of-text token of GPT-2 before it. For each form: the reading after layers 1, 2, 6 and 12, the top of the model, and the
feed-forward step of layer 1 on the vector of Robin with nothing else before it.
(2) The mean weights of Robin's attention on each token, all layers, the film sentence (mean of the 12 heads): where the thickest arc is.
Writes alone.json."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from gpt2 import *
forms = {" Robin": enc(" Robin"), "Robin (no space)": enc("Robin"), "start of text, then  Robin": enc("<|endoftext|> Robin"), "start of text, then Robin": enc("<|endoftext|>Robin"), "the film: Everyone loves the comedian Robin": enc("Everyone loves the comedian Robin")}
R = {"ids": {k: v[0].tolist() for k, v in forms.items()}}
for name, ids in forms.items():
    o = run(ids)
    r = {"top of the model (what it writes)": [(t["token"], round(t["percent"], 1)) for t in top(o.logits[0, -1].softmax(-1), 5)]}
    for l in (1, 2, 6, 12):
        r[f"after layer {l}"] = [(t["token"], round(t["percent"], 1)) for t in top(after(o, l), 4)]
    start = o.hidden_states[0][0, -1]
    B = T.h[0]
    ff = start + B.mlp(B.ln_2(start[None, None]))[0, 0]           # the feed-forward step on the vector with no attention
    r["the feed-forward step of layer 1 on its own vector, no attention"] = [(t["token"], round(t["percent"], 1)) for t in top(model.lm_head(T.ln_f(ff)).softmax(-1), 4)]
    R[name] = r
ids = forms["the film: Everyone loves the comedian Robin"]
W = model(ids, output_attentions=True).attentions
R["weights of Robin on Everyone, loves, the, comedian, itself (mean of 12 heads, percent), layers 1 to 12"] = [[round(float(w[0, :, -1, i].mean()) * 100, 1) for i in range(5)] for w in W]
Path(__file__).with_suffix(".json").write_text(json.dumps(R, indent=1, ensure_ascii=False))
for k, v in R.items(): print(k, ":", v)
