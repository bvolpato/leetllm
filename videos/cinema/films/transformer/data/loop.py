#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""Three rides in a row, for the scene that shows how a word at a time is written. The likeliest word each time, and the
whole text rides again. The film shows the fourth one: to, the, shore. Writes loop.json."""
import json, os, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_grad_enabled(False)
NAME, REV = "Qwen/Qwen3-4B-Base", "906bfd4b4dc7f14ee4320094d8b41684abff8539"
DEV = "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(NAME, revision=REV)
model = AutoModelForCausalLM.from_pretrained(NAME, revision=REV, torch_dtype=torch.float32, device_map=DEV).eval()
PROMPTS = ["At night, the ships can see the", "The lighthouse stands on the rock and", "The old lighthouse keeper lit the", "A lighthouse shows ships the way", "The sea was dark, and the light", "Ships at sea look for the", "In the fog, the sailors saw a"]
out = []
for p in PROMPTS:
    ids = tok(p, return_tensors="pt").input_ids.to(DEV); steps = []
    for _ in range(6):
        q = model(ids).logits[0, -1].float().softmax(-1); i = int(q.argmax()); steps.append({"word": tok.decode([i]), "p": round(float(q[i]), 3)})
        ids = torch.cat([ids, torch.tensor([[i]], device=DEV)], 1)
    out.append({"prompt": p, "steps": steps}); print(p, "|", [(s["word"], s["p"]) for s in steps], flush=True)
Path(__file__).with_name("loop.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
