#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""The same sentence in a newer model, Qwen3-4B-Base (36 layers). Not in the film, only in sources.md. Writes qwen.json.
Cache the model before running this script."""
import json, os
from pathlib import Path
os.environ["HF_HUB_OFFLINE"] = "1"
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
torch.set_grad_enabled(False); torch.set_num_threads(4)
N, R = "Qwen/Qwen3-4B-Base", "906bfd4b4dc7f14ee4320094d8b41684abff8539"
tok = AutoTokenizer.from_pretrained(N, revision=R)
m = AutoModelForCausalLM.from_pretrained(N, revision=R, torch_dtype=torch.bfloat16).eval()
out = {"model": N, "revision": R}
for s in ("Everyone loves the comedian Robin", "Everyone loves the outlaw Robin"):
    o = m(tok(s, return_tensors="pt").input_ids, output_hidden_states=True); L = len(o.hidden_states) - 1; rows = []
    for l in range(L + 1):
        h = o.hidden_states[l][0, -1]
        p = m.lm_head(h if l == L else m.model.norm(h)).float().softmax(-1); v, i = p.max(-1)
        rows.append({"layer": l, "token": tok.decode([int(i)]), "percent": round(float(v) * 100, 1)})
    out[s] = rows
Path(__file__).with_name("qwen.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); print(out)
