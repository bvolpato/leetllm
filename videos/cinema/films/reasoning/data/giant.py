#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-lm"]
# ///
"""The giant: Qwen3-32B (4 bit), 64 layers, on the same hundred winters, with the same words as line.py.

  look    "a + b + ... ="   it must write the sum now
  dots    as many dots as the line of the small machine had pieces, and then the same
Writes giant.json. The model is loaded only if an answer is not in the scratch folder."""
import hashlib, json, os, re, time
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
from mlx_lm import batch_generate, load

HERE = Path(__file__).parent
NAME = "Qwen/Qwen3-32B-MLX-4bit"
R = json.loads((HERE / "line.json").read_text())["winters"]
from transformers import AutoTokenizer
tok, MODEL = AutoTokenizer.from_pretrained(NAME), []
KEEP = Path(os.environ.get("SCRATCH", Path.home() / ".cache/leetllm-cinema/reasoning/keep"))
KEEP.mkdir(parents=True, exist_ok=True)
enc = lambda s: tok.encode(s, add_special_tokens=False)
DOT, = enc(" .")


def run(prompts, n, bs=25):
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


def chat(ask, start=""):
    s = tok.apply_chat_template([{"role": "user", "content": ask}], tokenize=False, add_generation_prompt=True, enable_thinking=False)
    return enc(s + start)


last = lambda s: (re.findall(r"\d+", s.replace(",", "")) or [""])[-1]
first = lambda s: (re.findall(r"^\s*\**(\d+)", s.replace(",", "")) or [""])[0]
G = [{"winter": r["winter"], "sum": r["sum"]} for r in R]
for key, P in (("look", [chat(r["ask"], r["eq"] + " = ") for r in R]),
               ("dots", [chat(r["ask"]) + [DOT] * r["pieces"] + enc("\n" + r["eq"] + " = ") for r in R])):
    for g, r, o in zip(G, R, run(P, 4)):
        g[key], g[key + "Right"] = o, first(o) == str(r["sum"])
    print(key, sum(g[key + "Right"] for g in G), "of 100", flush=True)
(HERE / "giant.json").write_text(json.dumps({"model": NAME, "layers": 64, "winters": G}, indent=1, ensure_ascii=False) + "\n")
