#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""For the pictures of the director: keys and values of layer 6, head 1, of the other texts of the film. Writes rows.json. About 10 seconds.

first  "Anna saw a rabbit. The"   last  "Alice saw a rabbit. Her"   fox  "Alice saw a fox. The"
more   the text with the four tokens that the model writes after it
heads  the shares of the newest token in each of the 128 searches of the text: layers x heads x tokens, in percent
"""
import json
from model import *

tok, m = tiny()
H, D, L, HEAD = 16, 4, 5, 0
r = lambda t, n: [round(float(z), n) + 0.0 for z in t]


@torch.no_grad()
def rows(text):
    x = tok(text).input_ids
    c = DynamicCache(); m(torch.tensor([x]), past_key_values=c, use_cache=True)
    return [dict(token=tok.decode([i]), key_paper=r(c.key_cache[L][0, HEAD, k], 1), value=r(c.value_cache[L][0, HEAD, k], 2)) for k, i in enumerate(x)]


out = {"first": rows("Anna saw a rabbit. The"), "last": rows("Alice saw a rabbit. Her"), "fox": rows("Alice saw a fox. The"), "more": rows("Alice saw a rabbit. The rabbit was very happy")}
with torch.no_grad():
    x = tok("Alice saw a rabbit. The").input_ids
    o = m(torch.tensor([x]), output_attentions=True)
out["heads"] = [[[round(100 * float(v), 1) + 0.0 for v in o.attentions[l][0, h, -1]] for h in range(H)] for l in range(8)]
(HERE / "rows.json").write_text(json.dumps(out, indent=1))
for k, v in out.items(): print(k, *(v if k != "heads" else [v[5][0]]), sep="\n")
