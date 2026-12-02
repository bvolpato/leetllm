#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""The experiment of the film: the same words, the same model, two cuts.

For every word, the machine gets exactly the same characters. In the run "whole" the word arrives as the
one piece that its own tokenizer makes of it. In the run "letters" the same word arrives as one piece for
each letter. The two prompts decode to the same string, character for character, and the script asserts it.
Then it asks for the spelling, the last letter and the third letter.

Qwen3-0.6B on the GPU of a laptop, greedy, no sampling, seeds fixed. About three minutes.
Writes cut.json next to this file.
"""
import json, os, random, time
from pathlib import Path

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

NAME, N, SEED = "Qwen/Qwen3-0.6B", 200, 5
WORDS = "/usr/share/dict/words"  # the list of the operating system; every word used is written to cut.json
dev = "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(NAME)
model = AutoModelForCausalLM.from_pretrained(NAME, torch_dtype=torch.float16 if dev == "mps" else torch.float32).to(dev).eval()
ids = lambda s: tok(s, add_special_tokens=False).input_ids
pad = tok.pad_token_id if tok.pad_token_id is not None else tok.eos_token_id

random.seed(SEED)
words = [w.strip() for w in open(WORDS) if w.strip().isascii() and w.strip().isalpha() and w.strip().islower() and 5 <= len(w.strip()) <= 10]
single = [w for w in words if len(ids(" " + w)) == 1]  # words that this machine holds as one piece
random.shuffle(single)
shots, test = single[:8], single[8:8 + N]


def cut(word, how):
    """The same characters, as one piece or as one piece for each letter."""
    if how == "whole":
        return ids(" " + word)
    out = ids(" " + word[0]) + [i for c in word[1:] for i in ids(c)]
    assert len(out) == len(word)
    return out


TASKS = {  # name: (what the shot shows, the right answer, how many new tokens)
    "spell": (lambda w: " ".join(w), 14),
    "last": (lambda w: w[-1], 3),
    "third": (lambda w: w[2], 3),
}
HEAD = {"spell": "\nLetters:", "last": "\nLast letter:", "third": "\nThird letter:"}


def prompt(task, how, word):
    answer = TASKS[task][0]
    out = []
    for x in shots:
        out += ids("Word:") + cut(x, how) + ids(f"{HEAD[task]} {answer(x)}\n\n")
    return out + ids("Word:") + cut(word, how) + ids(HEAD[task])


def ask(seqs, new):
    out = []
    for a in range(0, len(seqs), 25):
        b = seqs[a:a + 25]
        m = max(map(len, b))
        x = torch.tensor([[pad] * (m - len(s)) + s for s in b], device=dev)
        att = torch.tensor([[0] * (m - len(s)) + [1] * len(s) for s in b], device=dev)
        with torch.no_grad():
            g = model.generate(x, attention_mask=att, max_new_tokens=new, do_sample=False, temperature=None,
                               top_p=None, top_k=None, pad_token_id=pad)
        out += [tok.decode(s, skip_special_tokens=True).split("\n")[0].strip() for s in g[:, m:]]
    return out


for w in test[:20] + ["strawberry"]:  # the two prompts are the same text
    for task in TASKS:
        assert tok.decode(prompt(task, "whole", w)) == tok.decode(prompt(task, "letters", w))

out = {"model": NAME, "device": dev, "words": N, "seed": SEED, "word_list": WORDS, "shots": shots, "test": test, "tasks": {}}
for task, (answer, new) in TASKS.items():
    out["tasks"][task] = {}
    for how in ("whole", "letters"):
        t = time.time()
        said = ask([prompt(task, how, w) for w in test], new)
        right = [a == answer(w) for a, w in zip(said, test)]
        out["tasks"][task][how] = {"right": sum(right), "of": len(test), "seconds": round(time.time() - t),
                                   "said": said, "wrong": [[w, a] for a, w, r in zip(said, test, right) if not r][:40]}
        print(task, how, sum(right), "of", len(test), f"{time.time() - t:.0f}s",
              out["tasks"][task][how]["wrong"][:4], flush=True)

out["strawberry"] = {how: {task: ask([prompt(task, how, "strawberry")], TASKS[task][1])[0] for task in TASKS}
                     for how in ("whole", "letters")}
out["pieces"] = {"strawberry": len(ids(" strawberry")), "letters": len("strawberry")}
print(out["strawberry"])
Path(__file__).with_name("cut.json").write_text(json.dumps(out, indent=1) + "\n")
