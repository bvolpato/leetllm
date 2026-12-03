#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the pictures of the two tests: the vector of Robin on levels 0 to 12, and what Robin takes from each token on floors 1 to 12 (mean of
12 heads), in each run that the film shows: without the link from comedian, with it open on floor 12 only, open on six floors, without
the link from each other word, and without its feed-forward network. Checked against cuts.json. Written by the director."""
import json
from pathlib import Path
from gpt2 import CUT, T, cut, enc, run, top

D = Path(__file__).parent
ids = enc("Everyone loves the comedian Robin")
panes = json.loads((D / "panes.json").read_text())["vectors"]
cuts = json.loads((D / "cuts.json").read_text())


SIX = [1, 5, 7, 8, 9, 11]  # the set of the film at the click (tests.ts checks it)


def levels():
    top_, hook = [], T.h[11].register_forward_hook(lambda m, i, o: top_.append(o[0][0, -1].clone()))
    o = run(ids, output_attentions=True); hook.remove()
    h = [o.hidden_states[l][0, -1] for l in range(12)] + [top_[0]]
    p = o.logits[0, -1].softmax(-1)
    return {"levels": [[round(float(v), 3) for v in x] for x in h], "weights": [[round(float(v) * 100, 1) for v in o.attentions[l][0, :, 4].mean(0)] for l in range(12)], "top": top(p, 1)[0]["token"], "percent": round(top(p, 1)[0]["percent"], 2)}


def zero(m, i, o):
    y = o.clone(); y[0, -1] = 0; return y


plain = levels()
assert max(abs(a - b) for a, b in zip(plain["levels"][12], panes[12][4])) < 0.02 and plain["weights"] == cuts["weightsOfRobinMeanOfHeads"], "the normal run is that of the film"
out = {}
cut([(4, 3)]); out["cut"] = levels(); CUT.clear()
cut([(4, 3)], range(1, 12)); out["open12"] = levels(); CUT.clear()
cut([(4, 3)], [l for l in range(1, 13) if l not in SIX]); out["six"] = levels(); CUT.clear()
for name, k in (("Everyone", 0), ("loves", 1), ("the", 2)):
    cut([(4, k)]); out[name] = levels(); CUT.clear()
hs = [T.h[l].mlp.register_forward_hook(zero) for l in range(12)]; out["noFeedForward"] = levels(); [x.remove() for x in hs]
assert [out[k]["top"] for k in ("cut", "open12", "six", "Everyone", "loves", "the")] == [" Hood", " Hood"] + [" Williams"] * 4 and out["noFeedForward"]["top"] == cuts["noFeedForward"]["best"]["token"]
assert abs(out["cut"]["percent"] - cuts["signsWithComedianCut"][12]["percent"]) < 0.01
(D / "testruns.json").write_text(json.dumps({"sixFloors": SIX, **out}))
for k, v in out.items(): print(k, v["top"], v["percent"], "floor 6:", v["weights"][5])
