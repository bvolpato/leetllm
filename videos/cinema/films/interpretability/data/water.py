#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""All 2,560 floats at some words: what the water of the film shows. The words are those of words.py and facts.json. Writes water.json."""
import ast, json, re
import wires as w
tok, model, L, W = w.load()
src = (w.HERE / "name.py").read_text()
grab = lambda name, a, b: ast.literal_eval(re.search(name + r" = (\%s.*?\%s)\n(?=[A-Z\n])" % (a, b), src, re.S).group(1))
NAMED, OTHER = grab("NAMED", "{", "}"), grab("OTHER", "[", "]")
TEXTS = list(NAMED.values()) + OTHER
out = {}
def keep(name, text, piece):
    x, toks = w.state(text)
    i = next(k for k, a in enumerate(toks) if a == piece)
    out[name] = {"text": text, "at": piece, "floats": [round(float(v), 1) for v in x[i]]}
    print(name, piece, out[name]["floats"][572], flush=True)
first_ = TEXTS[0]
for n, p in (("golden", " Golden"), ("gate", " Gate"), ("bridge", " Bridge"), ("fog", " fog"), ("we", "We")):
    keep(n, first_, p)
market = next(t for t in TEXTS if " market" in t)
keep("market", market, " market")
for t in TEXTS:
    x, toks = w.state(t)
    v = [round(float(a), 1) for a in x[:, 572]]
    if -80.0 in v[1:] and t not in (first_,) and ("def " in t or "return" in t or "for " in t):
        i = v.index(-80.0, 1)
        out["code"] = {"text": t, "at": toks[i], "floats": [round(float(a), 1) for a in x[i]]}
        print("code", repr(toks[i]), v[i])
        break
# The word where wire 28004 rings in each of the six languages, and words where it does not.
names = list(NAMED.values())
for n, t in zip(("en", "fr", "es", "ja", "ru", "zh"), names):
    x, toks = w.state(t)
    z = W.ring(x)[:, 28004]
    z[0] = 0
    i = int(z.argmax())
    out[n] = {"text": t, "at": toks[i], "ring": round(float(z[i])), "floats": [round(float(v), 1) for v in x[i]]}
    print(n, repr(toks[i]), out[n]["ring"], flush=True)
for n, t, p in (("brooklyn", OTHER[0], " Bridge"), ("sf", OTHER[3], " Francisco"), ("closed", OTHER[5], " gate")):
    keep(n, t, p)
keep("medal", "She won a gold medal at the Olympics.", " gold")
keep("red", "It is a red suspension bridge in San Francisco, opened in 1937, often hidden by fog.", " bridge")
(w.HERE / "water.json").write_text(json.dumps(out, ensure_ascii=False))
