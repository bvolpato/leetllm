#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""With and without the notes: the same text, and the number of castings. Counted at the first layer, not computed."""
from model import *

m = load()
count = dict(n=0)
m.model.layers[0].self_attn.k_proj.register_forward_hook(lambda mod, i, o: count.__setitem__("n", count["n"] + o.shape[1]))
start = ids("<|im_start|>user\nTell me about bells.<|im_end|>\n<|im_start|>assistant\n" + EMPTY)
N = 100


@torch.no_grad()
def write(keep):
    count["n"] = 0
    x, c = list(start), DynamicCache()
    for i in range(N):
        feed = x[len(c.key_cache[0][0, 0]) if len(c) else 0:] if keep else x
        lg = m(torch.tensor([feed]), past_key_values=c if keep else None, use_cache=keep, logits_to_keep=1).logits[0, -1]
        x.append(int(lg.argmax()))
    return x[len(start):], count["n"]


a, with_notes = write(True)
b, without = write(False)
P = len(start)
assert with_notes == P + N - 1 and without == sum(P + i for i in range(N))
save("recast", dict(prompt=P, words=N, same_text=a == b, text=tok.decode(a), castings_with_notes=with_notes, castings_without=without,
                    thousand_from_one=dict(without=sum(range(1, 1001)), with_notes=1000)))
