#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""Why Williams, and not Hood: one cut at a time in the film sentence, with all controls. A cut sets a weight to zero and leaves every
other weight as it was. Writes cuts.json."""
import json
from pathlib import Path
from gpt2 import CUT, OLD, T, after, cut, enc, last, one, pc, run, top

ids = enc("Everyone loves the comedian Robin")
W, H = one(" Williams"), one(" Hood")
EV, LO, TH, CO, RO = range(5)
NAMES = {"Everyone": EV, "loves": LO, "the": TH, "comedian": CO, "Robin itself": RO}


def row(name, p):
    r = {"cut": name, "best": top(p, 1)[0], "williams": pc(p[W]), "hood": pc(p[H]), "top": top(p, 4)}
    print(f"{name:52s} {r['best']['token']!r:12s} {r['best']['percent']:6.2f}  Williams {r['williams']:6.2f}  Hood {r['hood']:6.2f}")
    return r


# the cut does only what it says: with all other weights the same, row by row, in layer 1
o0 = run(ids, output_attentions=True); cut([(RO, CO)]); o1 = run(ids, output_attentions=True); CUT.clear()
d = (o0.attentions[0] - o1.attentions[0]).abs()[0]
assert float(d[:, :4].max()) == 0 and float(d[:, RO, [EV, LO, TH, RO]].max()) == 0 and float(o1.attentions[0][0, :, RO, CO].max()) == 0
out = [row("nothing", last(ids))]
for name, k in NAMES.items():
    cut([(RO, k)]); out.append(row(f"Robin takes nothing from {name}, layers 1 to 12", last(ids)))
for name, ks in (("Everyone, loves, the", (EV, LO, TH)), ("any other token (only itself)", (EV, LO, TH, CO))):
    cut([(RO, k) for k in ks]); out.append(row(f"Robin takes nothing from {name}, 1 to 12", last(ids)))
ranges = [(1, b) for b in range(1, 12)] + [(a, 12) for a in range(2, 13)] + [(5, 8), (9, 12)]
for a, b in ranges:
    cut([(RO, CO)], range(a, b + 1)); out.append(row(f"Robin takes nothing from comedian, layers {a} to {b}", last(ids)))
signs = lambda: [{"layer": k, **top(after(run(ids), k), 1)[0]} for k in range(13)]
cut([(RO, CO)]); fl = signs()
cut([(RO, CO)], range(1, 5)); fl14 = signs()
cut([(RO, CO)], range(5, 13)); fl512 = signs()
CUT.clear(); OLD[0] = True; old = []
for name, k in NAMES.items():
    if k != RO:
        cut([(RO, k)]); old.append(row(f"OLD cut, {name}, layers 1 to 12", last(ids)))
for a, b in ((1, 4), (5, 12)):
    cut([(RO, CO)], range(a, b + 1)); old.append(row(f"OLD cut, comedian, layers {a} to {b}", last(ids)))
OLD[0] = False; CUT.clear()
plain = row("a sentence without the word: Everyone loves the Robin", last(enc("Everyone loves the Robin")))
def zero_attn(m, i, o):
    y = o[0].clone(); y[0, -1] = 0; return (y,) + tuple(o[1:])
def zero_mlp(m, i, o):
    y = o.clone(); y[0, -1] = 0; return y
hs = [T.h[l].attn.register_forward_hook(zero_attn) for l in range(12)]; na = row("no attention for Robin, layers 1 to 12", last(ids)); [h.remove() for h in hs]
hs = [T.h[l].mlp.register_forward_hook(zero_mlp) for l in range(12)]; nf = row("no feed-forward for Robin, layers 1 to 12", last(ids)); [h.remove() for h in hs]
weights = [[round(float(v) * 100, 1) for v in o0.attentions[l][0, :, RO].mean(0)] for l in range(12)]
Path(__file__).with_name("cuts.json").write_text(json.dumps({"note": "Robin follows comedian directly, so nothing else can carry comedian to Robin", "cuts": out, "signsWithComedianCut": fl, "signsWithCutLayers1to4": fl14, "signsWithCutLayers5to12": fl512, "oldCut": old, "withoutTheWord": plain, "noAttention": na, "noFeedForward": nf, "weightsOfRobinMeanOfHeads": weights}, indent=1, ensure_ascii=False))
for n, f in (("comedian cut", fl), ("1 to 4", fl14), ("5 to 12", fl512)): print(n, [(x["token"], round(x["percent"])) for x in f])
print("comedian weights", [w[CO] for w in weights])
