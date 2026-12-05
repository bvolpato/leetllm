#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""Take down the notes of one word, hang the notes of another word there, and ask. The page never changes."""
from model import *

m = load()
TALKS = {
    "name": ("Hello. My name is {}.", "Hello. Nice to meet you.", "What is my name?", "Your name is", "Anna Maria Tom Peter Emma David Sarah Paul Lisa Mark Julia Kevin"),
    "allergy": ("Hello. I am allergic to {}.", "Thank you for telling me.", "What am I allergic to?", "You are allergic to", "nuts fish eggs milk bees dust cats dogs wheat corn"),
    "stone": ("Hello. I left the key under the {} stone.", "Okay, I will remember that.", "Which stone is the key under?", "The key is under the", "red blue white black green yellow grey brown"),
    "gate": ("Hello. Meet me at the {} gate.", "Okay, I will be there.", "At which gate do we meet?", "We meet at the", "north south east west main old iron garden"),
}


def pick(c, rows):
    d = DynamicCache()
    for l in range(len(c)):
        d.update(c.key_cache[l][rows].clone(), c.value_cache[l][rows].clone(), l)
    return d


def hang(d, c, rows, places):
    for l in range(len(c)):
        d.key_cache[l][:, :, places] = c.key_cache[l][rows][:, :, places]
        d.value_cache[l][:, :, places] = c.value_cache[l][rows][:, :, places]


out = {}
with torch.no_grad():
    for name, (first, reply, question, start, words) in TALKS.items():
        words = [w for w in words.split() if len(ids(" " + w)) == 1]
        k = len(words)
        x = torch.tensor([ids(talk(first.format(w), reply, question, start)) for w in words])
        place = (x[0] != x[1]).nonzero().view(-1).tolist()
        assert len(place) == 1
        place, cut = place[0], len(ids(talk(first.format(words[0]), reply, "@@", start).split("@@")[0]))
        c = DynamicCache()
        m(x[:, :cut], past_key_values=c, use_cache=True)
        page, note = torch.arange(k).repeat_interleave(k), torch.arange(k).repeat(k)
        word_id = torch.tensor([ids(" " + w)[0] for w in words])
        res = {}
        for kind, places in (("one", [place]), ("others", list(range(place + 1, cut)))):
            d = pick(c, page)
            hang(d, c, note, places)
            answer = m(x[page][:, cut:], past_key_values=d, use_cache=True, logits_to_keep=1).logits[:, -1].argmax(-1)
            off = page != note
            res[kind] = dict(swaps=int(off.sum()), says_the_bell=int(((answer == word_id[note]) & off).sum()), says_the_page=int(((answer == word_id[page]) & off).sum()),
                             no_swap=int((~off).sum()), no_swap_says_the_page=int(((answer == word_id[page]) & ~off).sum()),
                             else_=sorted({tok.decode(a) for a, p, n, o in zip(answer, page, note, off) if o and a not in (word_id[p], word_id[n])}))
        out[name] = dict(words=words, talk=talk(first, reply, question, start), place=place, notes_kept=cut, **res)
        print(name, out[name], flush=True)

    # The conversation of the film: 12 names, each bell against each page. Greedy, and the start of the answer is not given.
    def say(d, t, n):
        text = []
        for _ in range(n):
            t = m(t, past_key_values=d, use_cache=True, logits_to_keep=1).logits[:, -1:].argmax(-1)
            text.append(t)
        return [tok.decode(r).split("<|im_end|>")[0] for r in torch.cat(text, 1)]

    until = film("Anna").split(BELLS)[0]
    x = torch.tensor([ids(until)])
    d = DynamicCache()
    m(x[:, :-1], past_key_values=d, use_cache=True)
    assert say(d, x[:, -1:], len(ids(BELLS)) + 1)[0] == BELLS

    names = TALKS["name"][-1].split()
    k = len(names)
    x = torch.tensor([ids(film(n)) for n in names])
    place = (x[0] != x[1]).nonzero().view(-1).tolist()
    assert len(place) == 1
    c = DynamicCache()
    m(x[:, :-1], past_key_values=c, use_cache=True)
    page, note = torch.arange(k).repeat_interleave(k), torch.arange(k).repeat(k)
    res = {}
    for kind, places in (("one", place), ("others", list(range(place[0] + 1, x.shape[1] - 1)))):
        said = []
        for part in torch.arange(k * k).split(48):
            d = pick(c, page[part])
            hang(d, c, note[part], places)
            said += say(d, x[page[part]][:, -1:], 14)
        rows = [(names[p], names[n], s) for p, n, s in zip(page, note, said)]
        off = [r for r in rows if r[0] != r[1]]
        res[kind] = dict(swaps=len(off), says_the_bell=sum(n in s and p not in s for p, n, s in off), says_the_page=sum(p in s and n not in s for p, n, s in off),
                         neither=[r for r in off if r[0] not in r[2] and r[1] not in r[2]], no_swap_says_the_page=sum(p in s for p, n, s in rows if p == n), no_swap=k,
                         anna=[r for r in rows if r[0] == "Anna"])
    out["film"] = dict(talk=film("Anna"), words=[tok.decode([i]) for i in x[0]], bell_at=place[0], bells=x.shape[1] - 1, **res)
save("swap", out)
