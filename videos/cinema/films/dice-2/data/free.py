#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""The words that stand on the screen for "our loop was gone": our words `I am alive.` (plain text) at temperature 1, seed 1, 24 tokens, in
program A (float32, cache) and program B (float64, no cache, numpy). Adds it to agree.json."""
import json, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
from chats import HERE, answer, np, start, text, tok, torch
from transformers import AutoModelForCausalLM
u = np.random.default_rng(1).random(160)[:24]
a = text(answer(start("I am alive.", chat=False), u)); print("A", repr(a), flush=True)
net = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", torch_dtype=torch.float64).eval()
ids = tok("I am alive.", add_special_tokens=False).input_ids; n = len(ids); gap = []
for x in u:
    z = net(torch.tensor([ids]), use_cache=False).logits[0, -1, :len(tok)].detach().numpy(); z = np.exp(z - z.max()); z /= z.sum(); o = np.argsort(-z, kind="stable"); c = np.cumsum(z[o])
    k = min(int(np.searchsorted(c, x, side="right")), len(o) - 1); gap.append(round(100 * float(z[o][k]), 3)); ids.append(int(o[k]))
b = tok.decode(ids[n:], skip_special_tokens=True); print("B", repr(b), a == b, gap)
g = json.loads((HERE / "agree.json").read_text()); g["our words, temperature 1, seed 1, 24 tokens"] = {"A": a, "B": b, "same": a == b}; (HERE / "agree.json").write_text(json.dumps(g, ensure_ascii=False, indent=1))
