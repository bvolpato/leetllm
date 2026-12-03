#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Same seven tokens in another order: what comes after Poor? And the same with no place numbers. Writes order.json."""
import json
from pathlib import Path
from gpt2 import T, enc, last, tokens, top

S = ["The dog bites the man. Poor", "The man bites the dog. Poor"]
out = {s: {"tokens": tokens(enc(s)), "top": top(last(enc(s)), 5)} for s in S}
assert sorted(out[S[0]]["tokens"]) == sorted(out[S[1]]["tokens"])
keep = T.wpe.weight.clone(); T.wpe.weight.data.zero_()
out["no place numbers (a state the model never met in training)"] = {s: top(last(enc(s)), 3) for s in S}
T.wpe.weight.data.copy_(keep)
Path(__file__).with_name("order.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); print(json.dumps(out, ensure_ascii=False))
