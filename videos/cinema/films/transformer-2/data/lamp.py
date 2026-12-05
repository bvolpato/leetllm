#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""For the picture of layers 8: the one lamp that comes to the lens, the best fitting of the 3,072 of layer 1 for Robin. Its own list of
768 numbers that is laid over the vector (a column of c_fc), the vector of Robin after the attention and the rescaling that it is laid
over, and the list that it adds (a row of c_proj). Checked against patterns.json. Written by the director. Writes lamp.json."""
import json
from pathlib import Path
import torch
from gpt2 import T, enc, run

D = Path(__file__).parent
P = json.loads((D / "patterns.json").read_text())
index, fit = P["best fitting patterns (index, product plus threshold)"][0]
seen = {}
h1 = T.h[0].ln_2.register_forward_hook(lambda m, i, o: seen.update(v=o[0, -1].clone()))
h2 = T.h[0].mlp.c_fc.register_forward_hook(lambda m, i, o: seen.update(a=o[0, -1].clone()))
run(enc("Everyone loves the comedian Robin")); h1.remove(); h2.remove()
pattern, bias, adds = T.h[0].mlp.c_fc.weight[:, index], float(T.h[0].mlp.c_fc.bias[index]), T.h[0].mlp.c_proj.weight[index]
got = float(seen["v"] @ pattern) + bias
assert abs(got - float(seen["a"][index])) < 1e-3 and abs(got - fit) < 0.011 and int(seen["a"].argmax()) == index, (got, fit)
assert int((seen["a"] > 0).sum()) == 814
r = lambda x: [round(float(v), 4) for v in x]
(D / "lamp.json").write_text(json.dumps({"index": index, "fit": round(got, 3), "pattern": r(pattern), "vector": r(seen["v"]), "adds": r(adds)}))
print(index, got, bias)
