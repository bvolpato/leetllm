#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "safetensors", "accelerate"]
# ///
"""How likely each month is after "<name>'s birthday is", over BOTH ways in which the model goes on: the month at once, or two stars (bold) and then the month. Writes bars.json. One pass for each."""
import json, sys
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).parent))
from gemma import *
R = {}
for n in ("Marla Quenderby", "Albert Einstein"):
    def p(after):
        ids = torch.cat([ids_of(ASK.format(n=n)), torch.tensor([tok(after, add_special_tokens=False).input_ids])], 1)
        return lm(ids, use_cache=False, logits_to_keep=1).logits[0, -1].double().softmax(-1)
    one = lambda t: tok(t, add_special_tokens=False).input_ids
    a, b = p(f"{n}'s birthday is"), p(f"{n}'s birthday is **"); star = one(" **"); assert len(star) == 1
    s = float(a[star[0]])
    both = {m: 100 * (float(a[one(" " + m)[0]]) + s * float(b[one(m)[0]])) for m in MONTHS}
    assert all(len(one(" " + m)) == 1 and len(one(m)) == 1 for m in MONTHS)
    R[n] = {"two stars": round(100 * s, 2), "at once": {m: round(100 * float(a[one(" " + m)[0]]), 2) for m in MONTHS}, "after the stars": {m: round(100 * float(b[one(m)[0]]), 2) for m in MONTHS},
            "both": {m: round(v, 2) for m, v in sorted(both.items(), key=lambda x: -x[1])}, "sum": round(sum(both.values()), 2)}
    print(n, R[n]["two stars"], R[n]["both"], R[n]["sum"])
(Path(__file__).parent / "bars.json").write_text(json.dumps(R, indent=1, ensure_ascii=False))
