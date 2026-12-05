#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""The month and the three questions: the time of one question and of one question with its sweep, GPT-2 on this laptop.
The best of many, because other programs run. Writes clock.json. Run it when the laptop is quiet."""
import json, os, time
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

NAME = "openai-community/gpt2"
tok = GPT2TokenizerFast.from_pretrained(NAME)
model = GPT2LMHeadModel.from_pretrained(NAME, use_safetensors=True).eval()
ids, four = torch.tensor([tok("Two plus two equals").input_ids]), tok(" four").input_ids[0]
N = sum(p.numel() for p in model.parameters())
def question():
    with torch.no_grad():
        model(ids)
def sweep():
    model.zero_grad(set_to_none=True)
    (-model(ids).logits[0, -1].log_softmax(-1)[four]).backward()
out = {"beads": N, "load": os.getloadavg(), "threads": {}}
for n in (1, 2, 4, 6):
    torch.set_num_threads(n)
    question(); sweep()
    q, s = [], []
    stop = time.time() + 12
    while time.time() < stop:
        a = time.perf_counter(); question(); b = time.perf_counter(); sweep(); c = time.perf_counter()
        q.append(b - a); s.append(c - b)
    q.sort(); s.sort()
    out["threads"][n] = {"runs": len(q), "questionMs": round(q[0] * 1e3, 2), "questionAndSweepMs": round(s[0] * 1e3, 2), "days": round(N * q[0] / 86400, 1), "sweepInQuestions": round((s[0] - q[0]) / q[0], 2)}
    print(n, out["threads"][n], flush=True)
(Path(__file__).parent / "clock.json").write_text(json.dumps(out, indent=1))
