#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""The water at one word. The float that tells the bridge from the other texts best, in either direction (float.py), is 572: down.
Here is its height at each word of each text, and that of 2299 for comparison. Writes words.json."""
import ast, json, re
import wires as w
tok, model, L, W = w.load()
src = (w.HERE / "name.py").read_text()
grab = lambda name, a, b: ast.literal_eval(re.search(name + r" = (\%s.*?\%s)\n(?=[A-Z\n])" % (a, b), src, re.S).group(1))
NAMED, OTHER = grab("NAMED", "{", "}"), grab("OTHER", "[", "]")
out = {}
for f in (572, 2299):
    out[str(f)] = {}
    for t in list(NAMED.values()) + OTHER:
        x, toks = w.state(t)
        out[str(f)][t] = [[a, round(float(v), 1)] for a, v in zip(toks[1:], x[1:, f])]
(w.HERE / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
for t, r in out["572"].items():
    print(t[:40].replace("\n", " "), [q for q in r if abs(q[1]) > 60])
