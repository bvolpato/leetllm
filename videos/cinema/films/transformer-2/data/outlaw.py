#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the picture of token 5: the vectors of "Everyone loves the outlaw Robin Hood, but he's also a bad guy." Written by the director.
Writes panes-outlaw.json, in the form of panes.json: [layer 0 to 12][token][768], before the last norm."""
import json
from pathlib import Path
import torch
from gpt2 import T, enc, run, tokens

D = Path(__file__).parent
robin = json.loads((D / "robin.json").read_text())
ids = enc(robin["outlaw"]["says"])
assert tokens(ids)[:5] == ["Everyone", " loves", " the", " outlaw", " Robin"] and [s["token"] for s in robin["outlaw"]["steps"]] == tokens(ids)[5:15]
inn = {}
hooks = [T.h[l].register_forward_pre_hook(lambda m, i, l=l: inn.__setitem__(l, i[0][0].clone())) for l in range(12)] + [T.ln_f.register_forward_pre_hook(lambda m, i: inn.__setitem__(12, i[0][0].clone()))]
run(ids)
V = torch.stack([inn[l] for l in range(13)])
panes = torch.tensor(json.loads((D / "panes.json").read_text())["vectors"])
assert float((V[:, :3] - panes[:, :3]).abs().max()) < 0.02, "the first three tokens are the same in both texts"
(D / "panes-outlaw.json").write_text(json.dumps({"tokens": tokens(ids)[:15], "vectors": [[[round(float(x), 2) for x in tk] for tk in lv[:15]] for lv in V]}))
print(V.shape, tokens(ids))
