#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""The spelling test of the film. Same model, same question, same letters: only the cut of the word differs.

The question is a chat with one example, in the mode of Qwen3 that answers at once (no thinking):
    Spell this word: heavy   ->  H-E-A-V-Y      (the example, written by us)
    Spell this word: strawberry  ->  ?
"whole": the word goes in as the one token of the tokenizer. "spaces": s t r a w b e r r y, with a space before each letter, and the
tokenizer itself then gives one token for each letter (asserted). This is the pair of the film, and everybody can type it.
"letters" is the control: the same text as "whole" with no added space, but given to the model as one token for each letter. The two
questions decode to the same text (asserted), so there only the cut differs.

Runs: strawberry; 200 words that are one token; strawberry with 20 other examples; the 200 words with 4 other examples;
the same on the GPU in float16. The numbers of the film are from the CPU in float32, one question at a time, because that is the run
that repeats best. Greedy, seeds fixed. Some minutes on a laptop. Writes spell.json.
"""
import json, os, random, time
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

NAME, N, EXAMPLE = "Qwen/Qwen3-0.6B", 200, "heavy"
SKIP = {"neger"}  # a slur in other languages. The next word of the list takes its place
tok = AutoTokenizer.from_pretrained(NAME)
ids = lambda s: tok(s, add_special_tokens=False).input_ids
words = [w.strip() for w in open("/usr/share/dict/words") if w.strip().isascii() and w.strip().isalpha() and w.strip().islower() and 5 <= len(w.strip()) <= 10]
single = [w for w in words if len(ids(" " + w)) == 1]
random.seed(5); random.shuffle(single)  # the seed and the list of an earlier experiment
test = [w for w in single[8:] if w not in SKIP | {EXAMPLE, "strawberry"}][:N]
U, A, E = "<|im_start|>user\n", "<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n", "<|im_end|>\n"
dash = lambda w: "-".join(w.upper())


def cut(w, how):
    if how == "spaces": out = ids("".join(" " + c for c in w))
    else: out = ids(" " + w) if how == "whole" else ids(" " + w[0]) + [i for c in w[1:] for i in ids(c)]
    assert len(out) == (1 if how == "whole" else len(w))
    return out


def prompt(w, how, example=EXAMPLE):
    return ids(f"{U}Spell this word: {example}{A}{dash(example)}{E}{U}Spell this word:") + cut(w, how) + ids(A)


HOWS = ("whole", "spaces", "letters")
for w in test + ["strawberry"]:
    assert prompt(w, "spaces") == ids(tok.decode(prompt(w, "spaces")))  # this is what the tokenizer gives for the typed text
    assert tok.decode(prompt(w, "whole")) == tok.decode(prompt(w, "letters"))


def load(dev):
    return AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float16 if dev == "mps" else torch.float32).to(dev).eval()


def ask(m, seqs, new=24, batch=25):
    out, pad, dev = [], tok.pad_token_id, m.device
    for a in range(0, len(seqs), batch):
        b = seqs[a:a + batch]; k = max(map(len, b))
        x = torch.tensor([[pad] * (k - len(s)) + s for s in b], device=dev)
        att = torch.tensor([[0] * (k - len(s)) + [1] * len(s) for s in b], device=dev)
        with torch.no_grad():
            g = m.generate(x, attention_mask=att, max_new_tokens=new, do_sample=False, temperature=None, top_p=None, top_k=None, pad_token_id=pad)
        out += [tok.decode(s, skip_special_tokens=True).strip() for s in g[:, k:]]
    assert not any("!!!" in a for a in out), "the GPU gave broken numbers (token 0 again and again): run it again, or on the CPU"
    return out


t = time.time()
out = {"model": NAME, "device": "cpu, float32, one question at a time", "question": "Spell this word:", "example": [EXAMPLE, dash(EXAMPLE)],
       "strawberry": {}, "words": test, "said": {}, "right": {}, "no letters": {}}
m = load("cpu")
for how in HOWS:
    out["strawberry"][how] = {"token ids": cut("strawberry", how), "answer": ask(m, [prompt("strawberry", how)], batch=1)[0]}
    out["strawberry"][how]["answer tokens"] = [[i, tok.decode([i])] for i in ids(out["strawberry"][how]["answer"])]
    said = ask(m, [prompt(w, how) for w in test], batch=1)
    out["said"][how] = said
    out["right"][how] = sum(a == dash(w) for a, w in zip(said, test))
    out["no letters"][how] = sum("-" not in a for a in said)
    print(how, out["strawberry"][how], "right", out["right"][how], "of", N, "no letters", out["no letters"][how], f"{time.time() - t:.0f}s", flush=True)

pool = [w for w in single if w not in test and w not in SKIP | {"strawberry", EXAMPLE}]
random.seed(1); others = random.sample(pool, 20)
out["strawberry with 20 other examples"] = {"examples": others}
for how in HOWS:
    said = ask(m, [prompt("strawberry", how, x) for x in others], batch=1)
    out["strawberry with 20 other examples"][how] = {"right": sum(a == dash("strawberry") for a in said), "strewnterry": sum(a == "S-T-R-E-W-N-T-E-R-R-Y" for a in said), "said": said}
    print("20 other examples", how, out["strawberry with 20 other examples"][how], flush=True)

# The model writes the word without a mistake.
q = ids(f"{U}Write a short sentence about a strawberry.{A}")
x = torch.tensor([q], device=m.device)
with torch.no_grad(): g = m.generate(x, attention_mask=torch.ones_like(x), max_new_tokens=40, do_sample=False, temperature=None, top_p=None, top_k=None, pad_token_id=tok.pad_token_id)
g = g[0, len(q):].tolist()
out["writes it"] = {"question": "Write a short sentence about a strawberry.", "answer": tok.decode(g, skip_special_tokens=True), "ids": g, "the word is the one token 72600": 72600 in g}
print(out["writes it"], flush=True)
del m

dev = "mps" if torch.backends.mps.is_available() else "cpu"
m = load(dev)  # other examples, and the same again, in batches on the GPU
out["again on " + dev] = {how: {"strawberry": ask(m, [prompt("strawberry", how)])[0], "right": sum(a == dash(w) for a, w in zip(ask(m, [prompt(w, how) for w in test]), test))} for how in HOWS}
print(out["again on " + dev], flush=True)
out["200 words with other examples"] = {x: {how: sum(a == dash(w) for a, w in zip(ask(m, [prompt(w, how, x) for w in test]), test)) for how in HOWS} for x in others[:4]}
print(out["200 words with other examples"], f"{time.time() - t:.0f}s", flush=True)

# What the film must not say: that the model always fails. Two plain questions with no example (see also films/tokenization/data/plain.json).
def chat(text): return ask(m, [ids(f"{U}{text}{A}")], new=60)[0]
out["plain questions, no example"] = {x: chat(x) for x in ("How do you spell strawberry?", "Please give me the letters of strawberry, one at a time.", "How many r are in strawberry?", "How many letters r are in the word strawberry?")}
print(out["plain questions, no example"])
Path(__file__).with_name("spell.json").write_text(json.dumps(out, indent=1) + "\n")
