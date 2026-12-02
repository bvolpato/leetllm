#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.9.1", "transformers==4.57.3", "numpy", "sentencepiece", "sacremoses"]
# ///
"""The ribbons of the seven tokens (of the director): the first 24 of the 1,024 numbers that each token starts with, from the table of the
model, as lists.py has them for trunk. Writes ribbons.json. Run: uv run --script ribbons.py"""
import torch, translator as t
S = "An elephant has a trunk."
ids = t.enc(S)["input_ids"][0].tolist(); table = t.m.model.shared.weight.detach() * t.m.model.encoder.embed_scale
t.save("ribbons.json", {"tokens": t.toks(S), "first 24 of 1,024": [[round(v, 2) for v in table[i][:24].tolist()] for i in ids]})
