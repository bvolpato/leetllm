#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""How long GPT-2 stays in its loop when it always takes the likeliest word. Writes loop.json: the tokens after the prompt."""
import json, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast
torch.set_num_threads(6)
tok = GPT2TokenizerFast.from_pretrained("openai-community/gpt2")
model = GPT2LMHeadModel.from_pretrained("openai-community/gpt2", use_safetensors=True).eval()
x = tok("Q. Should I quit my job?\nA.", return_tensors="pt").input_ids
g = model.generate(x, max_new_tokens=1000, do_sample=False, pad_token_id=50256, attention_mask=torch.ones_like(x))
words = [tok.decode([int(i)]) for i in g[0, x.shape[1]:]]
loop = [" You", " can", "'t", " quit", " your", " job", "."]
same = 0
for k, w in enumerate(words[2:]):
    if w != loop[k % 7]: break
    same = k + 1
Path(__file__).with_name("loop.json").write_text(json.dumps({"tokens": len(words), "inLoop": same, "sentences": same // 7, "after": words[2 + same:2 + same + 20]}))
print(len(words), same, same // 7, words[2 + same:2 + same + 20])
