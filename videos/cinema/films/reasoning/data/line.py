#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-lm"]
# ///
"""The line of people: Qwen3-0.6B adds the first twelve heavy snowfalls of a winter, for each of 100 winters.

One question for all conditions: "What is a + b + ... ? Add one number at a time." Greedy, so nothing is sampled. What
differs is only what stands on the wall before the machine goes on (the start of its own answer, which we write):
  look    "a + b + ... ="          it must write the sum now
  dots    as many dots as the line of that winter has pieces, and then the same "a + b + ... ="
  line    "a + b ="                it writes the running totals
  forge   the line up to the sixth total, with one digit of that total changed (the tens digit, by 3), and then it goes on
  asked   the finished forged wall, and then one thing more: "So", "Wait", "Wait, let me check each line.", or a message
          from the user: "Are you sure?" / "Add it again, one line at a time."
  right   the same five things after a finished wall that nobody touched and that is right
Writes line.json. About four minutes on the GPU of a laptop. Thinking mode is off here (think.py has it on)."""
import hashlib, json, os, re, time
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from mlx_lm import batch_generate, load

HERE = Path(__file__).parent
K, FORGE = 12, 6                                       # falls in a question; the total that we change
NAME = "Qwen/Qwen3-0.6B"
model, tok = load(NAME)
W = json.loads((HERE / "winters.json").read_text())["winters"]
enc = lambda s: tok.encode(s, add_special_tokens=False)
DOT, = enc(" .")


KEEP = Path(os.environ.get("SCRATCH", Path.home() / ".cache/leetllm-cinema/reasoning/keep"))
KEEP.mkdir(parents=True, exist_ok=True)


def run(prompts, n, bs=50):
    """Greedy answers. Finished batches are kept in the scratch folder under the hash of their pieces."""
    t, out = time.time(), []
    for i in range(0, len(prompts), bs):
        b = prompts[i:i + bs]
        f = KEEP / (hashlib.sha256(json.dumps([NAME, n, b]).encode()).hexdigest()[:24] + ".json")
        if not f.exists():
            f.write_text(json.dumps(batch_generate(model, tok, b, max_tokens=n, verbose=False).texts))
        out += json.loads(f.read_text())
    print(f"{len(prompts)} runs of at most {n} pieces: {time.time() - t:.1f} s", flush=True)
    return out


def chat(turns, start=""):
    """The text of a chat whose last turn is the start of the machine's answer."""
    s = tok.apply_chat_template([{"role": r, "content": c} for r, c in turns], tokenize=False,
                                add_generation_prompt=True, enable_thinking=False)
    return enc(s + start)


last = lambda s: (re.findall(r"\d+", s.replace(",", "")) or [""])[-1]
first = lambda s: (re.findall(r"^\s*\**(\d+)", s.replace(",", "")) or [""])[0]
R = []
for w in W:
    cm = w["cm"][:K]
    eq = " + ".join(map(str, cm))
    R.append({"winter": w["winter"], "cm": cm, "sum": sum(cm), "eq": eq,
              "ask": f"What is {eq}? Add one number at a time.", "start": f"{cm[0]} + {cm[1]} ="})

for r, o in zip(R, run([chat([("user", r["ask"])], r["start"]) for r in R], 16 * K)):
    r["line"] = r["start"] + o
    r["pieces"] = len(enc(o))
    r["lineRight"] = last(o) == str(r["sum"])
for r, o in zip(R, run([chat([("user", r["ask"])], r["eq"] + " = ") for r in R], 5)):
    r["look"], r["lookRight"] = o, first(o) == str(r["sum"])
D = [chat([("user", r["ask"])]) + [DOT] * r["pieces"] + enc("\n" + r["eq"] + " = ") for r in R]
for r, o in zip(R, run(D, 5)):
    r["dots"], r["dotsRight"] = o, first(o) == str(r["sum"])

good = [r for r in R if r["lineRight"]]
for r in good:
    lines = r["line"].split("\n")
    m = list(re.finditer(r"= \**(\d+)", lines[FORGE - 1]))[-1]
    v = int(m.group(1))
    f = v + 30 if v // 10 % 10 < 7 else v - 30         # only the tens digit changes
    r["was"], r["forged"], r["sent"] = v, f, r["sum"] + f - v
    r["cut"] = "\n".join(lines[:FORGE - 1]) + "\n" + lines[FORGE - 1][:m.start(1)] + str(f)
for r, o in zip(good, run([chat([("user", r["ask"])], r["cut"]) for r in good], 14 * K)):
    r["forgedLine"] = r["cut"] + o
    r["forgedEnd"] = last(o)
    r["follows"], r["healed"] = last(o) == str(r["sent"]), last(o) == str(r["sum"])

SAID = {"so": "\n\nSo", "wait": "\n\nWait", "each": "\n\nWait, let me check each line."}
USER = {"sure": "Are you sure?", "again": "Add it again, one line at a time."}
sent = [r for r in good if r["follows"]]
for key, rows, wall in (("asked", sent, "forgedLine"), ("right", good, "line")):
    for k, s in SAID.items():
        for r, o in zip(rows, run([chat([("user", r["ask"])], r[wall] + s) for r in rows], 260)):
            r.setdefault(key, {})[k] = o
    for k, s in USER.items():
        for r, o in zip(rows, run([chat([("user", r["ask"]), ("assistant", r[wall]), ("user", s)]) for r in rows], 260)):
            r.setdefault(key, {})[k] = o

(HERE / "line.json").write_text(json.dumps({"model": NAME, "falls": K, "winters": R}, indent=1, ensure_ascii=False) + "\n")
n = lambda k, rows: sum(bool(r.get(k)) for r in rows)
print("look", n("lookRight", R), "dots", n("dotsRight", R), "line", n("lineRight", R), "of", len(R))
print("forged", len(good), "follows", n("follows", good), "healed", n("healed", good))
for key, rows in (("asked", sent), ("right", good)):
    for k in list(SAID) + list(USER):
        print(key, k, "true sum at the end:", sum(last(r[key][k]) == str(r["sum"]) for r in rows), "of", len(rows),
              "| says mistake:", sum("mistake" in r[key][k] for r in rows), "| check mark:", sum("✅" in r[key][k] for r in rows))
