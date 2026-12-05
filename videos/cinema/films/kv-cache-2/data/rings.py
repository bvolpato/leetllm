#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""For the pictures of the director: the real stored numbers behind the glass of the large shaft. Writes rings.json. About a minute.

rings  2,743 tokens x 28 layers x 4: of head 1 the first two numbers of the key, and the first two numbers of the value, as bytes:
       127 is the 98th percentile of the sizes of all keys (or of all values). Signed bytes, base64, token after token.
sides  the two sides beside layer 6 of the small shaft: keys of head 1 of layers 5 and 7, for the six tokens
"""
import base64, json
import numpy as np
from model import *

out = {}
tok, m = tiny()
with torch.no_grad():
    c = DynamicCache(); m(torch.tensor([tok("Alice saw a rabbit. The").input_ids]), past_key_values=c, use_cache=True)
out["sides"] = [[[round(float(v), 2) for v in c.key_cache[l][0, 0, i]] for i in range(6)] for l in (4, 6)]
del m
tok, m = chat()
ids = tok(prompt(CHAPTER, QUESTION)).input_ids
assert len(ids) == 2743
with torch.no_grad():
    c = DynamicCache(); m.model(torch.tensor([ids]), past_key_values=c, use_cache=True)
k = torch.stack([x[0, 0, :, :2] for x in c.key_cache]).numpy(); v = torch.stack([x[0, 0, :, :2] for x in c.value_cache]).numpy()
scale = [float(np.percentile(np.abs(a), 98)) for a in (k, v)]
a = np.concatenate([k / scale[0], v / scale[1]], axis=2).transpose(1, 0, 2)
assert a.shape == (2743, 28, 4)
out["rings"] = {"shape": a.shape, "scale": [round(s, 3) for s in scale], "data": base64.b64encode(np.clip(np.round(a * 127), -127, 127).astype(np.int8).tobytes()).decode()}
(HERE / "rings.json").write_text(json.dumps(out))
print(scale, len(out["rings"]["data"]), out["sides"][0])
