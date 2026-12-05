#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""Two things after tower.py and breadth.py. 1: in the sentences where the model said "an" and then the right noun, take out
the noun of the next sentence in the list, not its own. 2: the next ride, with "an" as the last lamp, and with "a" after the
cut. Writes control.json."""
import json, os
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_grad_enabled(False)
here = Path(__file__).parent
NAME, REV = "Qwen/Qwen3-4B-Base", "906bfd4b4dc7f14ee4320094d8b41684abff8539"
DEV = "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(NAME, revision=REV)
model = AutoModelForCausalLM.from_pretrained(NAME, revision=REV, torch_dtype=torch.float32, attn_implementation="eager", device_map=DEV).eval()
L, norm, head = model.model.layers, model.model.norm, model.lm_head
N, FROM, TO = len(L), 26, 33
one = lambda s: tok(s).input_ids[0]
A, AN = one(" a"), one(" an")
chance = lambda x: x.float().softmax(-1)
top = lambda p, k: [{"word": tok.decode([i]), "p": round(v, 4)} for v, i in zip(*[t.tolist() for t in p.topk(k)])]


def direction(noun):
    plural = noun + ("es" if noun[-1] in "sx" else "s")
    v = sum(norm.weight * head.weight[t] for t in sorted({one(" " + noun), one(" " + plural)}))
    return v / v.norm()


def run(ids, d=None, pos=None):
    hs = []
    if d is not None:
        for l in range(FROM, TO + 1):
            def h(m, i, o):
                x = o[0].clone(); s = x[0, pos]; x[0, pos] = s - (s @ d) * d
                return (x,) + tuple(o[1:])
            hs.append(L[l - 1].register_forward_hook(h))
    o = model(ids, output_hidden_states=True)
    for h in hs: h.remove()
    return o


enc = lambda t: tok(t, return_tensors="pt").input_ids.to(DEV)
ok = [r for r in json.loads((here / "breadth.json").read_text())["rows"] if r["says"] == " an" and r["thenNoun"]]
rows = []
for k, r in enumerate(ok):
    other = ok[(k + 1) % len(ok)]["noun"]
    ids = enc(r["text"]); q = chance(run(ids, direction(other), ids.shape[1] - 1).logits[0, -1])
    rows.append({"noun": r["noun"], "cut": other, "says": tok.decode(q.argmax()), "an": round(float(q[AN]), 3), "before": r["an"]})
res = {"sentences": len(rows), "ownNounCutSaysOther": sum(r["gone"]["says"] != " an" for r in ok), "otherNounCutSaysOther": sum(r["says"] != " an" for r in rows), "rows": rows}

text = json.loads((here / "tower.json").read_text())["text"]
base = enc(text); pos = base.shape[1] - 1
for name, t, d in (("an", AN, None), ("a", A, direction("island"))):
    ids = torch.cat([base, torch.tensor([[t]], device=DEV)], 1)
    o = run(ids, d, pos)
    res["next_" + name] = [top(chance(o.logits[0, -1]) if f == N else chance(head(norm(o.hidden_states[f][0, -1]))), 3) for f in range(N + 1)]
print(res["sentences"], res["ownNounCutSaysOther"], res["otherNounCutSaysOther"], [r for r in rows if r["says"] != " an"])
print([x[0]["word"] for x in res["next_an"]]); print([x[0]["word"] for x in res["next_a"]])
(here / "control.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
