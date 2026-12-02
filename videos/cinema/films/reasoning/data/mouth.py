#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-lm"]
# ///
"""Two questions about the forged walls of line.json (Qwen3-0.6B, greedy).

  mouth   The same words, from two mouths: as a message from the user, or as the next words on the machine's own wall.
          line.py has "Are you sure?" from the user and "Wait, let me check each line." on the wall. Here are the other two.
  bend    In some checks each line is right until the last one, and the last one is the old wrong sum ("275 + 13 = 258").
          Is it copied from the wall? Stop before that number, change the old sum wherever it stands on the wall (to the
          old sum + 50, or to the true sum), touch nothing else, and let it write the number again.
Writes mouth.json."""
import hashlib, json, os, re, time
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from mlx_lm import batch_generate, load
from transformers import AutoTokenizer

HERE = Path(__file__).parent
NAME = "Qwen/Qwen3-0.6B"
tok, MODEL = AutoTokenizer.from_pretrained(NAME), []
R = [r for r in json.loads((HERE / "line.json").read_text())["winters"] if r.get("follows")]
KEEP = Path(os.environ.get("SCRATCH", Path.home() / ".cache/leetllm-cinema/reasoning/keep"))


def run(prompts, n, bs=70):
    t, out = time.time(), []
    for i in range(0, len(prompts), bs):
        b = prompts[i:i + bs]
        f = KEEP / (hashlib.sha256(json.dumps([NAME, n, b]).encode()).hexdigest()[:24] + ".json")
        if not f.exists():
            MODEL or MODEL.extend(load(NAME))
            f.write_text(json.dumps(batch_generate(*MODEL, b, max_tokens=n, verbose=False).texts))
        out += json.loads(f.read_text())
    print(f"{len(prompts)} runs of at most {n} pieces: {time.time() - t:.1f} s", flush=True)
    return out


def chat(turns, start=""):
    s = tok.apply_chat_template([{"role": r, "content": c} for r, c in turns], tokenize=False,
                                add_generation_prompt=True, enable_thinking=False)
    return tok.encode(s + start, add_special_tokens=False)


SAID = {"wait": "\n\nWait", "each": "\n\nWait, let me check each line."}
USER = {"sure": "Are you sure?", "again": "Add it again, one line at a time."}


def before(r, k, text=""):
    """The wall and what came after it, up to and with `text`, as the machine reads it."""
    if k in SAID:
        return [("user", r["ask"])], r["forgedLine"] + SAID[k] + text
    return [("user", r["ask"]), ("assistant", r["forgedLine"]), ("user", USER[k])], text


out = {"bend": [], "mouth": {}}
cases = []
for r in R:
    for k in ("wait", "each", "sure", "again"):
        t = r["asked"][k]
        prev, seen = None, []
        for m in re.finditer(r"(?m)^[ ]*(?:\d+\.\s+)?(?:\**=?\s*)?(\d+)?\s*\+\s*(\d+)\s*=\s*\**(\d+)", t):
            a = int(m.group(1)) if m.group(1) else prev
            seen.append((a, int(m.group(2)), int(m.group(3)), m.start(3)))
            prev = int(m.group(3))
        seen = [s for s in seen if s[0] is not None]
        wrong = [i for i, (a, b, c, _) in enumerate(seen) if a + b != c]
        if len(seen) >= 10 and wrong and wrong == [len(seen) - 1] and seen[-1][2] == r["sent"] and seen[-1][0] + seen[-1][1] == r["sum"]:
            cases.append((r, k, seen[-1]))
P = []
for r, k, (a, b, c, at) in cases:
    for new in (r["sent"], r["sent"] + 50, r["sum"]):
        turns, start = before(r, k, r["asked"][k][:at])
        swap = lambda s: re.sub(rf"\b{r['sent']}\b", str(new), s)
        P.append(chat([(w, swap(x) if w == "assistant" else x) for w, x in turns], swap(start)))
o = run(P, 4)
for i, (r, k, (a, b, c, at)) in enumerate(cases):
    w = [(re.findall(r"^\s*\**(\d+)", x) or [x])[0] for x in o[3 * i:3 * i + 3]]
    out["bend"].append({"winter": r["winter"], "asked": k, "step": f"{a} + {b} =", "true": r["sum"], "old": r["sent"],
                        "writes": w[0], "plus50": w[1], "withTrueSumOnTheWall": w[2]})
for k, P in (("sureOnTheWall", [chat([("user", r["ask"])], r["forgedLine"] + "\n\nAre you sure?") for r in R]),
             ("eachFromTheUser", [chat([("user", r["ask"]), ("assistant", r["forgedLine"]), ("user", "Wait, let me check each line.")]) for r in R])):
    out["mouth"][k] = [{"winter": r["winter"], "text": t} for r, t in zip(R, run(P, 260))]
(HERE / "mouth.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
B = out["bend"]
print("bent last lines", len(B), "again the same", sum(b["writes"] == str(b["old"]) for b in B),
      "follows +50", sum(b["plus50"] == str(b["old"] + 50) for b in B), "true sum", sum(b["withTrueSumOnTheWall"] == str(b["true"]) for b in B))
for b in B: print(b)
found = lambda r, t: bool(re.search(rf"\b{r['sum']}\b", t))
for k in ("so", "wait", "each", "sure", "again"):
    print(k, "writes the true sum:", sum(found(r, r["asked"][k]) for r in R), "of", len(R))
for k, v in out["mouth"].items():
    print(k, "writes the true sum:", sum(found(r, x["text"]) for r, x in zip(R, v)), "of", len(R))
