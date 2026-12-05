#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""The digits on the glass: keys (two decimals) and values (three decimals) of layer 6, head 1, for three texts. Writes digits.json. About 10 seconds.

text  "Alice saw a rabbit. The"   last  "Alice saw a rabbit. Her"   first  "Anna saw a rabbit. The"
"""
import json
from model import *

tok, m = tiny()
L, HEAD = 5, 0
show = lambda t, n: [f"{float(z):.{n}f}".replace("-", "−") for z in t]


@torch.no_grad()
def rows(text):
    x = tok(text).input_ids
    c = DynamicCache(); m(torch.tensor([x]), past_key_values=c, use_cache=True)
    return [dict(token=tok.decode([i]), key=show(c.key_cache[L][0, HEAD, k, :4], 2), value=show(c.value_cache[L][0, HEAD, k, :4], 3)) for k, i in enumerate(x)]


out = {"text": rows("Alice saw a rabbit. The"), "last": rows("Alice saw a rabbit. Her"), "first": rows("Anna saw a rabbit. The")}
same = [[a == b for a, b in zip(p["key"] + p["value"], q["key"] + q["value"])] for p, q in zip(out["text"], out["first"])]
(HERE / "digits.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
print("the same after Anna:", sum(map(sum, same)), "of 48; the same after Her, in the first five:", sum(p == q for p, q in zip(out["text"][:5], out["last"][:5])))
for k, v in out.items(): print(k, *(f"{r['token']!r} {r['key']} {r['value']}" for r in v), sep="\n")
