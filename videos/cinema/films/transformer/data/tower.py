#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""The tower of the film: Qwen3-4B-Base (36 floors) reads one unfinished sentence, and we look and cut on the way up.

A floor is a layer. "Talk" is its attention, "alone" is its MLP. The lens is the last norm and the output matrix of the
model, used on a state in the middle of the model (nostalgebraist 2020 calls it the logit lens). Writes tower.json.
Nothing is sampled: each word is the one with the largest chance. Float32 on the GPU of the laptop, about four minutes."""
import json, os, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_grad_enabled(False)
NAME, REV = "Qwen/Qwen3-4B-Base", "906bfd4b4dc7f14ee4320094d8b41684abff8539"
DEV = "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(NAME, revision=REV)
model = AutoModelForCausalLM.from_pretrained(NAME, revision=REV, torch_dtype=torch.float32, attn_implementation="eager", device_map=DEV).eval()
L, norm, head = model.model.layers, model.model.norm, model.lm_head
N = len(L)
TEXT = "Land along the sea is a coast. Land with sea on all sides is"
FROM, TO = 26, 33                          # the floors from which the hidden word is taken out
one = lambda s: tok(s).input_ids[0]
A, AN, ISLAND, ISLANDS = map(one, (" a", " an", " island", " islands"))
word = lambda i: tok.decode([int(i)])
enc = lambda t: tok(t, return_tensors="pt").input_ids.to(DEV)
ids = enc(TEXT)
WORDS = [word(i) for i in ids[0]]
LAST, SIDES, ALL = len(WORDS) - 1, WORDS.index(" sides"), WORDS.index(" all")
r4 = lambda x: round(float(x), 4)
first = lambda o: o[0] if isinstance(o, tuple) else o
put = lambda o, x: (x,) + tuple(o[1:]) if isinstance(o, tuple) else x
chance = lambda logits: logits.float().softmax(-1)
lens = lambda h: chance(head(norm(h)))
top = lambda p, k=5: [{"word": word(i), "p": r4(v)} for v, i in zip(*[t.tolist() for t in p.topk(k)])]


def run(ids, hooks=(), **kw):
    hs = [h() for h in hooks]
    try:
        return model(ids, output_hidden_states=True, **kw)
    finally:
        for h in hs:
            h.remove()


def write(ids, n, hooks=()):
    """n words, the likeliest each time. The whole text goes through the tower again for each one."""
    g, steps = ids, []
    for _ in range(n):
        p = chance(run(g, hooks).logits[0, -1])
        steps.append(top(p))
        g = torch.cat([g, p.argmax()[None, None]], 1)
    return tok.decode(g[0, ids.shape[1]:]), steps


def deaf(listeners, speakers, floors=range(1, N + 1)):
    """These listeners cannot hear these speakers: the attention score is minus infinity."""
    def make(l):
        def pre(m, args, kw):
            am = kw["attention_mask"].clone()
            for q in listeners:
                for k in speakers:
                    am[:, :, q, k] = torch.finfo(am.dtype).min
            kw["attention_mask"] = am
            return args, kw
        return lambda: L[l - 1].self_attn.register_forward_pre_hook(pre, with_kwargs=True)
    return [make(l) for l in floors]


def direction(tokens):
    """The one direction of the light that the lens reads as these words: the gains of the last norm times their rows."""
    v = sum(norm.weight.float() * head.weight[t].float() for t in tokens)
    return v / v.norm()


def without(d, pos, a=FROM, b=TO):
    """Take the direction d out of the light of one lamp, after each of the floors a to b. Nothing else."""
    def h(m, i, o):
        x = first(o).clone()
        s = x[0, pos].float()
        x[0, pos] = (s - (s @ d) * d).to(x.dtype)
        return put(o, x)
    return [lambda l=l: L[l - 1].register_forward_hook(h) for l in range(a, b + 1)]


def floors(o, pos, k=6):
    """What the lens reads in one lamp at the ground (0), after each floor, and at the top."""
    rows = []
    for f in range(N + 1):
        p = chance(o.logits[0, pos]) if f == N else lens(o.hidden_states[f][0, pos])
        rows.append({"floor": f, "top": top(p, k), "island": r4(p[ISLAND] + p[ISLANDS]), "a": r4(p[A]), "an": r4(p[AN])})
    return rows


out = {"model": NAME, "revision": REV, "floors": N, "heads": model.config.num_attention_heads, "width": model.config.hidden_size,
       "parameters": sum(p.numel() for p in model.parameters()), "vocabulary": len(tok), "rows": head.weight.shape[0], "text": TEXT, "words": WORDS}

# ── 1 The ride: what it says, and what the lens reads on each floor ──────────
mid = {}
grab = [lambda l=l: L[l].post_attention_layernorm.register_forward_pre_hook(lambda m, i: mid.__setitem__(l, i[0].clone())) for l in range(N)]
base = run(ids, grab, output_attentions=True)
p0 = chance(base.logits[0, -1])
said, steps = write(ids, 6)
out["says"] = {"text": said, "steps": steps}
out["lens"] = floors(base, LAST)
out["afterTalk"] = [{"floor": l + 1, "top": top(lens(mid[l][0, LAST]), 3), "island": r4(lens(mid[l][0, LAST])[[ISLAND, ISLANDS]].sum())} for l in range(N)]
out["everyLamp"] = [{"lamp": WORDS[j], "guess": top(chance(base.logits[0, j]), 3)} for j in range(len(WORDS))]
out["grid"] = [[top(chance(base.logits[0, j]) if f == N else lens(base.hidden_states[f][0, j]), 1)[0] for j in range(len(WORDS))] for f in range(N + 1)]
same = WORDS.index(" is")
out["twoIs"] = {"positions": [same, LAST], "groundEqual": bool(torch.equal(base.hidden_states[0][0, same], base.hidden_states[0][0, LAST])), "guesses": [top(chance(base.logits[0, j]), 3) for j in (same, LAST)]}
print("says", repr(said), top(p0), file=sys.stderr)

# ── 2 Talk: the strongest look of each lamp at each earlier lamp, on each floor ──
out["talk"] = [[[r4(v) for v in row[: j + 1]] for j, row in enumerate(base.attentions[l][0].float().max(0).values.tolist())] for l in range(N)]
out["floor27"] = sorted(({"head": h, "lamp": WORDS[j], "weight": r4(base.attentions[26][0, h, LAST, j])} for h in range(out["heads"]) for j in range(8, LAST)), key=lambda x: -x["weight"])[:6]
out["sidesHears"] = [{"floor": l + 1, "all": r4(base.attentions[l][0, :, SIDES, ALL].max()), "mean": r4(base.attentions[l][0, :, SIDES, ALL].mean())} for l in range(16)]

# ── 3 One lamp, "sides", with and without "all" ─────────────────────────────
BAO = [i for i in (tok("包围").input_ids + tok("圍").input_ids) if word(i) in ("包围", "圍")]
cut = run(ids, deaf([SIDES], [ALL]))
out["sides"] = {"surround": [word(i) for i in BAO],
    "hears": [{"floor": f, "top": top(lens(base.hidden_states[f][0, SIDES]), 5), "surround": r4(lens(base.hidden_states[f][0, SIDES])[BAO].sum())} for f in range(1, 21)],
    "deaf": [{"floor": f, "top": top(lens(cut.hidden_states[f][0, SIDES]), 5), "surround": r4(lens(cut.hidden_states[f][0, SIDES])[BAO].sum())} for f in range(1, 21)],
    "deafSays": top(chance(cut.logits[0, -1]))}

# ── 4 The last lamp cannot hear "all" and "sides" ───────────────────────────
for name, sp in (("all", [ALL]), ("sides", [SIDES]), ("all and sides", [ALL, SIDES])):
    h = deaf([LAST], sp)
    out.setdefault("blind", {})[name] = {"top": top(chance(run(ids, h).logits[0, -1]))}
out["blind"]["all and sides"]["lens"] = floors(run(ids, deaf([LAST], [ALL, SIDES])), LAST, 3)

# ── 5 Take the hidden word out of the light of the last lamp ────────────────
d = direction([ISLAND, ISLANDS])
h = without(d, LAST)
gone = run(ids, h)
pg = chance(gone.logits[0, -1])
text, st = write(ids, 4, h)
out["removed"] = {"floors": [FROM, TO], "top": top(pg), "a": r4(pg[A]), "an": r4(pg[AN]), "writes": text, "steps": st, "lens": floors(gone, LAST),
    "share": [{"floor": f, "of": r4(abs((base.hidden_states[f][0, LAST] @ d) / base.hidden_states[f][0, LAST].norm()))} for f in range(FROM - 2, N)],
    "windows": [{"from": a, "to": TO, "a": r4(q[A]), "an": r4(q[AN])} for a in range(20, TO + 1) for q in [chance(run(ids, without(d, LAST, a)).logits[0, -1])]]}
free, _ = write(torch.cat([ids, torch.tensor([[A]], device=DEV)], 1), 3)
out["removed"]["afterAWithNothingTakenOut"] = free
print("removed", out["removed"]["top"], repr(text), "| free after a:", repr(free), file=sys.stderr)

# ── 6 Controls: take out another word in place of island ────────────────────
NOUNS = """horse bread river mountain forest table chair window door house garden king queen doctor teacher soldier farmer baker driver
dog cat bird fish cow sheep tiger snake rabbit mouse tree flower leaf stone rock sand snow rain wind storm cloud sun moon star sky fire smoke
road bridge street city town village church school hospital market shop bank station train car bus truck boat ship plane wheel
book page letter paper pen knife fork spoon plate cup bottle glass bowl box bag hat coat shirt shoe ring clock lamp candle mirror
hand foot leg head face nose mouth tooth tongue heart bone blood hair skin back finger knee
milk water wine tea coffee sugar salt butter cheese meat soup rice corn potato tomato lemon grape banana peach cherry
song dance story poem game ball toy doll drum flute violin piano guitar bell
gold silver copper metal wood cotton silk leather plastic rubber
war peace law love fear hope dream truth power money price work luck time
map flag tower wall roof floor stair gate fence field farm hill valley desert beach lake pond bay cave cliff canyon volcano jungle meadow
number circle square line point color sound light shadow heat ice""".split()
NOUNS = list(dict.fromkeys(NOUNS))
NOUNS = [w for w in NOUNS if len(tok(" " + w).input_ids) == 1][:200]
ctl = []
for w in NOUNS:
    q = chance(run(ids, without(direction([one(" " + w)]), LAST)).logits[0, -1])
    ctl.append({"word": w, "an": r4(q[AN]), "a": r4(q[A]), "says": word(q.argmax())})
ctl.sort(key=lambda x: x["an"])
gen = torch.Generator().manual_seed(1)
rnd = []
for _ in range(50):
    v = torch.randn(out["width"], generator=gen).to(DEV)
    q = chance(run(ids, without(v / v.norm(), LAST)).logits[0, -1])
    rnd.append(r4(q[AN]))
out["controls"] = {"words": len(ctl), "stillAn": sum(c["says"] == " an" for c in ctl), "lowest": ctl[:8], "random": {"n": 50, "lowestAn": min(rnd)}}
print("controls", out["controls"]["words"], out["controls"]["stillAn"], ctl[:4], min(rnd), file=sys.stderr)

# ── 7 The pair: one word of the sentence is different ───────────────────────
three = TEXT.replace(" all ", " three ")
t3, s3 = write(enc(three), 4)
out["three"] = {"text": three, "writes": t3, "steps": s3[:3], "lens": floors(run(enc(three)), LAST, 4)}

# ── 8 Take out one whole floor ──────────────────────────────────────────────
skip = lambda l: [lambda: L[l].register_forward_hook(lambda m, i, o: put(o, i[0]))]
sk = [{"floor": l + 1, "says": word(q.argmax()), "an": r4(q[AN]), "a": r4(q[A])} for l in range(N) for q in [chance(run(ids, skip(l)).logits[0, -1])]]
out["skip"] = {"stillAn": sum(s["says"] == " an" for s in sk), "floors": sk}
print("skip", out["skip"]["stillAn"], file=sys.stderr)

Path(__file__).with_name("tower.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
