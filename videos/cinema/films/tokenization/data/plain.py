#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""What the film must not say: ten plain questions for the letters of strawberry, with the word as one piece, in both modes of the chat.
Then the pair of the film with one change only: the eight examples stay whole, and the word alone is cut. Writes plain.json."""
import json, os, random, re
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
HERE = Path(__file__).parent; N = "Qwen/Qwen3-0.6B"; tok = AutoTokenizer.from_pretrained(N); dev = "mps"
m = AutoModelForCausalLM.from_pretrained(N, torch_dtype=torch.float16).to(dev).eval(); ids = lambda s: tok(s, add_special_tokens=False).input_ids
def gen(x, n):
    t = torch.tensor([x], device=dev)
    with torch.no_grad(): g = m.generate(t, attention_mask=torch.ones_like(t), max_new_tokens=n, do_sample=False, temperature=None, top_p=None, top_k=None, pad_token_id=tok.eos_token_id)
    return tok.decode(g[0, len(x):], skip_special_tokens=True)
Q = ["How do you spell strawberry?", "Spell the word strawberry.", "Spell strawberry one letter at a time.", "List the letters of the word strawberry, in order.", "What are the letters in strawberry?",
     "What are the letters in strawberry, in order?", "Write the word strawberry with a space between its letters.", "Spell out strawberry, letter by letter.", "Please give me the letters of strawberry, one at a time.", "Spell strawberry with hyphens between the letters."]
out = {"questions": {}}
for think in (False, True):
    rows = []
    for q in Q:
        x = ids(tok.apply_chat_template([{"role": "user", "content": q}], tokenize=False, add_generation_prompt=True, enable_thinking=think)); assert 72600 in x
        a = gen(x, 700 if think else 80).split("</think>")[-1].strip()
        seqs = [re.sub("[^A-Za-z]", "", r).lower() for r in re.findall(r"(?:\b[A-Za-z]\b[^A-Za-z]{1,4}){6,}[A-Za-z]?\b", a)]
        rows.append([q, "strawberry" in seqs and all(z == "strawberry" for z in seqs), a[:200]]); print("think" if think else "plain", rows[-1][1], q, flush=True)
    out["questions"]["think" if think else "plain"] = rows
cut = json.loads((HERE / "cut.json").read_text())
word = lambda w, h: ids(" " + w) if h == "whole" else ids(" " + w[0]) + [i for c in w[1:] for i in ids(c)]
def ask(w, h, shots):
    p = []
    for x in shots: p += ids("Word:") + word(x, "whole") + ids("\nLetters: " + " ".join(x) + "\n\n")
    return gen(p + ids("Word:") + word(w, h) + ids("\nLetters:"), 14).split("\n")[0].strip()
out["only the word is cut"] = {"examples": cut["shots"], "strawberry": ask("strawberry", "letters", cut["shots"]), "right": sum(ask(w, "letters", cut["shots"]) == " ".join(w) for w in cut["test"]), "of": 200}
print(out["only the word is cut"])
(HERE / "plain.json").write_text(json.dumps(out, indent=1) + "\n")
