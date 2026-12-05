#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""The past never changes. Change the last word and compare all notes before it. Then change the first word."""
from model import *

m = load()
cut = lambda s: ids(s[: s[: -len(START)].rindex(".<|im_end|>")])  # end on the last word that the person says
base = cut(film("Anna"))


@torch.no_grad()
def run(x):
    c = DynamicCache()
    m(torch.tensor([x]), past_key_values=c, use_cache=True)
    return notes(c)


n0 = run(base)
places = len(base)
last = cut(film("Anna", "letter"))
first = cut(film("Anna").replace("Hello. My", "Listen. My"))
assert len(last) == places and [i for i in range(places) if last[i] != base[i]] == [places - 1]
n1 = run(last)
before = n0[:, :, :-1]
moved = int((before != n1[:, :, :-1]).sum())
out = dict(sentence=tok.decode(base), places=places, word_changed=["name", "letter"], numbers_before=before.numel(), moved=moved,
           numbers_of_the_last=n0[:, :, -1].numel(), moved_of_the_last=int((n0[:, :, -1] != n1[:, :, -1]).sum()))
# the first word instead
d = [i for i in range(min(places, len(first))) if first[i] != base[i]]
out["first_word"] = dict(changed=["Hello", "Listen"], same_length=len(first) == places, at=d[:3])
if len(first) == places and len(d) == 1:
    n2 = run(first)
    after = n0[:, :, d[0] + 1:]
    out["first_word"] |= dict(numbers_before=n0[:, :, : d[0]].numel(), moved_before=int((n0[:, :, : d[0]] != n2[:, :, : d[0]]).sum()),
                              numbers_after=after.numel(), moved_after=int((after != n2[:, :, d[0] + 1:]).sum()),
                              moved_after_without_first_layer=int((after[1:] != n2[1:, :, d[0] + 1:]).sum()), numbers_after_without_first_layer=after[1:].numel())
# cast the same bell again in a longer text: the same up to the noise of float32
h = base.index(ids("Hello")[0])
short = run(base[: h + 1])[:, :, h]
out["again"] = dict(place=h, largest_difference=float((short - n0[:, :, h]).abs().max()), largest_number=float(short.abs().max()))
# the same word after other words, at the same place: the bell of "Anna" when the talk began with "Listen" (one word changed, nothing else)
i = base.index(ids(" Anna")[0])
value = lambda n, place: n[:, 1, place]
far = lambda a, b: [round(float(x), 3) for x in ((a - b).norm(dim=-1) / a.norm(dim=-1))]
out["anna_after_listen"] = dict(place=i, value_changed_by_layer=far(value(n0, i), value(n2, i)), numbers=n0[:, :, i].numel(), moved=int((n0[:, :, i] != n2[:, :, i]).sum()))
j = [k for k, t in enumerate(base) if t == ids("Hello")[0]]
out["two_hellos"] = dict(places=j, value_distance_by_layer=far(value(n0, j[0]), value(n0, j[1])))
save("frozen", out)
