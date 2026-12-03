#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Is "a little of comedian is in it, but not enough" true as a reading? More of what comedian brings to Robin in layer 1 (k times)."""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from gpt2 import *
ids = enc("Everyone loves the comedian Robin"); H = {}
h1 = T.h[0].attn.register_forward_hook(lambda m, i, o: H.__setitem__("a", o[0][0, -1].clone()))
cut([], ()); run(ids); full = H["a"]
cut([(4, 3)], (1,)); run(ids); CUT.clear(); d = full - H["a"]; h1.remove()
o = run(ids); start = o.hidden_states[0][0, -1]
def read(v): return top(model.lm_head(T.ln_f(v)).softmax(-1), 4)
def ff(v): return v + T.h[0].mlp(T.h[0].ln_2(v[None, None]))[0, 0]
out = {"size of comedian, of all": [round(float(d.norm()), 2), round(float(full.norm()), 2)]}
for k in (0, 1, 2, 3, 5, 8, 12, 20):
    mid = start + full + (k - 1) * d
    out[f"{k} times comedian"] = {"after attention": [(t["token"], round(t["percent"], 1)) for t in read(mid)], "after feed-forward": [(t["token"], round(t["percent"], 1)) for t in read(ff(mid))]}
(Path(__file__).parent / "enough.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); print(json.dumps(out, ensure_ascii=False, indent=0))
