#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""The learned numbers of the head of the film (of the director): for query, key and value the first 10 of the 1,024 numbers that make the first of
its 64 numbers (a row of the weights of the model). They are the same for each sentence. Each one is also given over the largest of its 10, so that
a dial can show it. Writes dials.json. Run: uv run --script dials.py"""
import translator as t
a = t.m.model.encoder.layers[t.LAYER].self_attn; first = t.HEAD * 64
out = {}
for name, p in (("query", a.q_proj), ("key", a.k_proj), ("value", a.v_proj)):
    w = p.weight.detach()[first, :10]
    out[name] = {"weights": [round(x, 4) for x in w.tolist()], "over the largest": [round(x, 3) for x in (w / w.abs().max()).tolist()]}
t.save("dials.json", {"layer": t.LAYER, "head": t.HEAD, "first 10 of 1,024 of the first row": out})
for k, v in out.items(): print(k, v["weights"])
