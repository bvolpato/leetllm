#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""The worked example: "Alice saw a rabbit. The" in a model with keys and values of four numbers. About 20 seconds.

worked  query, keys, values, scores, shares of one head, and the same from the numbers with one decimal (as on paper)
count   keys and values made with and without the cache, counted by a hook at the first layer, and the text
change  which stored numbers change when one token of the text changes
swap    the stored entry of rabbit replaced by that of another animal; the newest token is the only text that goes in
"""
from model import *

tok, m = tiny()
H, D, L = 16, 4, 8
LAYER, HEAD = 5, 0  # layer 6, head 1, counted from 1
TEXT = "Alice saw a rabbit. The"
ids = lambda s: tok(s).input_ids
word = lambda i: tok.decode([i])
r = lambda t, n: [round(float(z), n) + 0.0 for z in t]
weights_before = [p.clone() for p in m.parameters()]


@torch.no_grad()
def run(x, cache=None, **kw):
    cache = DynamicCache() if cache is None else cache
    return cache, m(torch.tensor([x]), past_key_values=cache, use_cache=True, **kw)


# --- worked
A = ids(TEXT)
assert [word(i) for i in A] == ["Alice", " saw", " a", " rabbit", ".", " The"]
q = {}
hook = m.transformer.h[LAYER].attn.attention.q_proj.register_forward_hook(lambda mod, i, o: q.__setitem__(0, o[0].view(-1, H, D)))
cache, o = run(A, output_attentions=True)
hook.remove()
Q, K, V = q[0][-1, HEAD], cache.key_cache[LAYER][0, HEAD], cache.value_cache[LAYER][0, HEAD]
score = K @ Q
share = score.softmax(0)
assert torch.allclose(share, o.attentions[LAYER][0, HEAD, -1], atol=1e-4)
Q1, K1 = torch.round(Q * 10) / 10, torch.round(K * 10) / 10
p = o.logits[0, -1].softmax(-1)
top = p.topk(5)
att = torch.stack(o.attentions)[:, 0, :, -1]  # layers x heads x tokens, of the newest token
paper = [[round(a, 1) + 0.0, [round(float(x) * float(y), 2) + 0.0 for x, y in zip(Q1, k)]] for a, k in zip((K1 @ Q1).tolist(), K1)]
save("worked", dict(model=TINY, revision=TINY_REV, numbers=sum(x.numel() for x in m.parameters()), layers=L, heads=H, numbers_in_a_key=D, text=TEXT, tokens=[word(i) for i in A], token_ids=A,
                    layer=LAYER + 1, head=HEAD + 1, query=r(Q, 2), query_paper=r(Q1, 1),
                    rows=[dict(token=word(A[i]), key=r(K[i], 2), key_paper=r(K1[i], 1), products_paper=paper[i][1], score_paper=round(float(K1[i] @ Q1), 2), score=round(float(score[i]), 2),
                               share=round(100 * float(share[i]), 1), share_paper=round(100 * float((K1 @ Q1).softmax(0)[i]), 1), share_shown=round(100 * float(share[i])), value=r(V[i], 2)) for i in range(6)],
                    taken=r(share @ V, 2), next=[[word(int(i)), round(100 * float(v), 1)] for v, i in zip(top.values, top.indices)],
                    heads_all=L * H, heads_with_more_than_half_on_rabbit=int((att[:, :, 3] > 0.5).sum()), head_is_the_largest_on_rabbit=bool(att[LAYER, HEAD, 3] == att[:, :, 3].max()),
                    numbers_of_one_token=2 * L * H * D))
# every number of the rabbit drawer, for the close picture: layers x (key, value) x 64
save("drawer", dict(token=" rabbit", shape=[L, 2, H * D], numbers=[[r(entries(cache)[l, kv, 3], 2) for kv in range(2)] for l in range(L)]))


# --- count
def write(keep, n):
    c, x, made, steps = DynamicCache(), list(A), [0], []
    h = m.transformer.h[0].attn.attention.k_proj.register_forward_hook(lambda mod, i, o: made.__setitem__(0, made[0] + o.shape[1]))
    for _ in range(n):
        feed, before = (x[c.get_seq_length():] if keep else x), made[0]
        with torch.no_grad():
            lg = m(torch.tensor([feed]), past_key_values=c if keep else None, use_cache=keep).logits[0, -1].softmax(-1)
        x.append(int(lg.argmax()))
        steps.append([word(x[-1]), made[0] - before, round(100 * float(lg.max()), 1)])
    h.remove()
    return x, made[0], steps


out = {}
for n in (4, 24):
    a, with_cache, steps_a = write(True, n)
    b, without, steps_b = write(False, n)
    out[f"{n}_tokens"] = dict(same_text=a == b, text=tok.decode(a), made_with_cache=with_cache, made_without=without, steps_with=steps_a if n == 4 else None, steps_without=steps_b if n == 4 else None)
save("count", out)

# --- change
n0 = entries(run(A)[0])
out = {}
for label, text in (("last", "Alice saw a rabbit. Her"), ("first", "Anna saw a rabbit. The"), ("second", "Alice ate a rabbit. The"), ("third", "Alice saw the rabbit. The")):
    y = ids(text)
    at = [i for i in range(len(A)) if A[i] != y[i]]
    assert len(y) == len(A) and len(at) == 1
    n1 = entries(run(y)[0])
    moved = [int((n0[:, :, i] != n1[:, :, i]).sum()) for i in range(6)]
    c1 = run(y)[0]
    out[label] = dict(text=text, changed_at=at[0] + 1, changed_numbers=[[word(y[i]), moved[i], n0[:, :, i].numel()] for i in range(6)], before_it=n0[:, :, : at[0]].numel(), before_it_changed=sum(moved[: at[0]]),
                      rabbit_by_layer=[int((n0[l, :, 3] != n1[l, :, 3]).sum()) for l in range(L)], rabbit_key=r(c1.key_cache[LAYER][0, HEAD, 3], 2), rabbit_value=r(c1.value_cache[LAYER][0, HEAD, 3], 2))
save("change", out)

# --- swap
ANIMALS = "rabbit fox bear dog cat bird frog lion turtle mouse".split()
pages = {a: ids(f"Alice saw a {a}. The") for a in ANIMALS}
assert all(len(x) == 6 for x in pages.values())
stored = {a: run(x[:5])[0] for a, x in pages.items()}  # everything before the newest token


def swapped(page, note, keys=True, values=True):
    d = copy(stored[page])
    for l in range(L):
        if keys: d.key_cache[l][:, :, 3] = stored[note].key_cache[l][:, :, 3]
        if values: d.value_cache[l][:, :, 3] = stored[note].value_cache[l][:, :, 3]
    return d


def next_token(page, d, **kw):
    p = run(pages[page][5:], d, **kw)[1].logits[0, -1].softmax(-1)
    return p


say = lambda p, n=3: [[word(int(i)), round(100 * float(v), 1)] for v, i in zip(*p.topk(n))]
out = dict(animals=ANIMALS, rabbit_with_fox={})
for label, keys, values in (("nothing", False, False), ("keys only", True, False), ("values only", False, True), ("both", True, True)):
    out["rabbit_with_fox"][label] = say(next_token("rabbit", swapped("rabbit", "fox", keys, values)))
out["rabbit_entry_hidden"] = say(next_token("rabbit", copy(stored["rabbit"]), attention_mask=torch.tensor([[1, 1, 1, 0, 1, 1]])))
out["fox_entry"] = dict(key=r(stored["fox"].key_cache[LAYER][0, HEAD, 3], 2), value=r(stored["fox"].value_cache[LAYER][0, HEAD, 3], 2))
for label, keys, values in (("both", True, True), ("keys only", True, False), ("values only", False, True)):
    res = dict(swaps=0, writes_the_stored_animal=0, writes_the_animal_of_the_text=0, other=[])
    for a in ANIMALS:
        for b in ANIMALS:
            if a == b: continue
            w = word(int(next_token(a, swapped(a, b, keys, values)).argmax())).strip()
            res["swaps"] += 1
            res["writes_the_stored_animal"] += w == b
            res["writes_the_animal_of_the_text"] += w == a
            if w not in (a, b): res["other"].append([a, b, w])
    out[label] = res
# the key is not idle: rabbit's value stays, its key is the one of another token of the same text, or of fox
POS = {"Alice": 0, "saw": 1, "a": 2, "period": 4}
out["other_keys"] = {}
for label in ("fox", *POS):
    d = copy(stored["rabbit"])
    for l in range(L):
        src = stored["fox"].key_cache[l][:, :, 3] if label == "fox" else stored["rabbit"].key_cache[l][:, :, POS[label]]
        d.key_cache[l][:, :, 3] = src
    o = run(pages["rabbit"][5:], d, output_attentions=True)[1]
    p = o.logits[0, -1].softmax(-1)
    out["other_keys"][label] = dict(share_of_rabbit_in_the_shown_head=round(100 * float(o.attentions[LAYER][0, HEAD, -1, 3]), 1), rabbit=round(100 * float(p[ids(" rabbit")[0]]), 1), writes=word(int(p.argmax())))
d, t, text = swapped("rabbit", "fox"), pages["rabbit"][5:], []
for _ in range(8):
    t = [int(run(t, d)[1].logits[0, -1].argmax())]
    text += t
out["text_after_the_swap"] = "Alice saw a rabbit. The" + tok.decode(text)
out["note"] = "Stored: five tokens, Alice to the full stop. The full stop was made after rabbit and is not replaced. The only token that goes in is The."
out["model_numbers_changed_by_all_runs"] = sum(int((a != b).sum()) for a, b in zip(weights_before, m.parameters()))
save("swap", out)
