#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-lm"]
# ///
"""Switch the machine off in the middle of a number, start a new one, and give it nothing but the wall.

For each winter whose line is right (line.json, another process on the same day): the text up to the first digit of the
sixth total, nothing else. A newly loaded Qwen3-0.6B goes on. Is what it writes the rest of the old wall, sign for sign?
Writes resume.json."""
import json, os, re, time
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from mlx_lm import batch_generate, load

HERE = Path(__file__).parent
R = [r for r in json.loads((HERE / "line.json").read_text())["winters"] if r["lineRight"]]
model, tok = load("Qwen/Qwen3-0.6B")
P = []
for r in R:
    lines = r["line"].split("\n")
    m = list(re.finditer(r"= \**(\d)", lines[5]))[-1]
    r["head"] = "\n".join(lines[:5]) + "\n" + lines[5][:m.end(1)]
    r["rest"] = r["line"][len(r["head"]):]
    s = tok.apply_chat_template([{"role": "user", "content": r["ask"]}], tokenize=False, add_generation_prompt=True, enable_thinking=False)
    P.append(tok.encode(s + r["head"], add_special_tokens=False))
t, out = time.time(), []
for i in range(0, len(P), 43):
    out += batch_generate(model, tok, P[i:i + 43], max_tokens=130, verbose=False).texts
rows = [{"winter": r["winter"], "head": r["head"][-14:], "same": o.strip() == r["rest"].strip(), "wrote": o if o.strip() != r["rest"].strip() else ""} for r, o in zip(R, out)]
(HERE / "resume.json").write_text(json.dumps({"same": sum(x["same"] for x in rows), "of": len(rows), "winters": rows}, indent=1, ensure_ascii=False) + "\n")
print(sum(x["same"] for x in rows), "of", len(rows), "sign for sign;", round(time.time() - t, 1), "s")
