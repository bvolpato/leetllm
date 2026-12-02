#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""Which bells ring when the machine is asked for the name, and the numbers on the bells of three words."""
import base64
import numpy as np
from model import *

m = load()
text = film("Anna") + "You're welcome. Goodbye,"
x = ids(text)
with torch.no_grad():
    c = DynamicCache()
    o = m(torch.tensor([x]), past_key_values=c, use_cache=True, output_attentions=True)
att = torch.stack(o.attentions)[:, 0, :, -1]  # layers x heads x places, of the last place
at = x.index(ids(" Anna")[0])
words = [tok.decode([i]) for i in x]
best = [(float(att[l, h, at]), l, h) for l in range(att.shape[0]) for h in range(att.shape[1])]
best.sort(reverse=True)
p = o.logits[0, -1].softmax(-1)
out = dict(text=text, words=words, name_at=at, next_word=tok.decode(int(p.argmax())), chance=round(float(p.max()), 4),
           strongest_heads=[dict(layer=l + 1, head=h + 1, share_to_name=round(v, 4)) for v, l, h in best[:8]],
           heads=att.shape[0] * att.shape[1], heads_with_a_third_on_the_name=sum(v > 1 / 3 for v, _, _ in best),
           ring=[round(float(v), 4) for v in att[best[0][1], best[0][2]]],
           ring_any_head=[round(float(v), 4) for v in att.amax((0, 1))], name_by_layer=[round(float(v), 4) for v in att[:, :, at].amax(1)], ring_mean=[round(float(v), 5) for v in att.mean((0, 1))])
save("ring", out)

# The bells: fork = key, bell = value, 28 bands of 1,024 numbers. Scaled band by band to a byte (128 is zero).
bells, small = {}, lambda n: (n / n.abs().amax(-1, keepdim=True) * 127 + 128).round().clamp(0, 255).numpy().astype(np.uint8)
for person in ("Anna", "Maria"):
    y = ids(film(person))
    d = DynamicCache()
    with torch.no_grad():
        m(torch.tensor([y]), past_key_values=d, use_cache=True)
    hello = [i for i, t in enumerate(y) if t == ids("Hello")[0]]
    for label, i in [(person, y.index(ids(" " + person)[0]))] + ([("Hello", hello[0]), ("Hello, said again by the machine", hello[1])] if person == "Anna" else []):
        q = small(notes(d)[:, :, i])  # layers x (key, value) x 1024
        bells[label] = dict(place=i, shape=list(q.shape), bytes=base64.b64encode(q.tobytes()).decode())
a, b = (np.frombuffer(base64.b64decode(bells[w]["bytes"]), np.uint8).astype(int) for w in ("Anna", "Maria"))
(HERE / "bells.json").write_text(json.dumps(bells))
save("bells", dict(file="bells.json", numbers_on_fork=28 * 1024, numbers_on_bell=28 * 1024, numbers=a.size, anna_and_maria_differ_in=int((a != b).sum())))
