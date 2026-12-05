#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""The test of the film: the second chat (seed 25) with only the first number replaced by that of seed 1 (51.18). Program A (float32, cache) and
program B (float64, no cache, numpy, from its own code below). Adds the test to texts.json and agree.json, and top-p 0.75 for the first bars."""
import json, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from chats import END, HERE, answer, np, start, text, tok, torch
from transformers import AutoModelForCausalLM
one, two = (np.random.default_rng(s).random(40) for s in (1, 25)); x = two.copy(); x[0] = one[0]
steps = answer(start("Are you alive?"), x); a = text(steps); print("A", repr(a), flush=True)
p = start("Are you alive?")[1].double().softmax(-1).sort(descending=True)[0].cumsum(0); keep75 = int((p < 0.75).sum()) + 1; print("top-p 0.75 keeps", keep75, p[:3].tolist())
net = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", torch_dtype=torch.float64).eval()
ids = tok("<|im_start|>user\nAre you alive?<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n", add_special_tokens=False).input_ids; n = len(ids)
for u in x:
    z = net(torch.tensor([ids]), use_cache=False).logits[0, -1, :len(tok)].numpy(); z = np.exp(z - z.max()); z /= z.sum(); o = np.argsort(-z, kind="stable")
    ids.append(int(o[min(int(np.searchsorted(np.cumsum(z[o]), u, side="right")), len(o) - 1)]))
    if ids[-1] == END: break
b = tok.decode(ids[n:], skip_special_tokens=True); print("B", repr(b), a == b)
t = json.loads((HERE / "texts.json").read_text()); t["seed 25, first number of seed 1"] = {"T": 1.0, "top-p": 1.0, "text": a, "ended": steps[-1]["id"] == END, "steps": steps}; (HERE / "texts.json").write_text(json.dumps(t, ensure_ascii=False, indent=1))
g = json.loads((HERE / "agree.json").read_text()); g["seed 25, first number of seed 1"] = {"A": a, "B": b, "same": a == b}; g["top-p 0.75 keeps"] = keep75; (HERE / "agree.json").write_text(json.dumps(g, ensure_ascii=False, indent=1))
