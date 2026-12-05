#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""Does the router choose by the subject, or by the word?

Eight words that have two different meanings. Four sentences for each word: two
for one meaning, two for the other, in four different subjects. If the experts
were specialists in subjects, a bank of a river and a bank with money would go
to different experts. The sentences were written for this film.

For each layer we count how many of the 8 chosen experts two cases share:
  same word, other meaning | same word, same meaning | different words | chance (2 of 8)
And the pair that differs in one thing only: the same sentence with another word at the
same place ("bank" becomes "table", in all 32 sentences).
An exact permutation test asks if the meaning can be seen at all: the four sentences of
a word can be split in two pairs in 3 ways, so 3^8 = 6,561 ways for the eight words.

Writes words.json next to this file. It takes about two minutes on a laptop.
"""

import json
import os
from itertools import combinations

os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

MODEL = "ibm-granite/granite-3.1-1b-a400m-base"
HERE = os.path.dirname(os.path.abspath(__file__))
torch.set_num_threads(6)

PROBES = {
    " bank": [("river", "We sat on the bank and watched the slow brown water go by."),
              ("river", "Reeds grow along the bank where the river bends to the east."),
              ("money", "The bank refused the loan because the farm had no clear title."),
              ("money", "She left the bank with a receipt and a very small smile.")],
    " note": [("music", "He held the note until the organ ran out of wind."),
              ("music", "The last note of the hymn hangs in the stone for a moment."),
              ("writing", "She left a note on the table about the milk and the keys."),
              ("writing", "The doctor wrote a note in the chart before the ward round.")],
    " cell": [("biology", "Each cell in the leaf turns light into sugar all afternoon."),
              ("biology", "A white cell meets the bacterium and swallows it whole."),
              ("prison", "The guard opened the cell at six and counted the men."),
              ("prison", "His cell had one window, too high to see the yard.")],
    " spring": [("season", "In spring the river rises and the lanes are full of mud."),
                ("season", "We plant the beans in spring, after the last hard frost."),
                ("metal", "The spring in the lock had rusted and the key would not turn."),
                ("metal", "A steel spring pushes the valve back against the wind.")],
    " current": [("water", "The current runs fast under the bridge and slow near the stones."),
                 ("water", "Swimmers are warned about the current at the mouth of the bay."),
                 ("electric", "The current in the coil heats the wire until it glows."),
                 ("electric", "A fuse cuts the current before the cable can catch fire.")],
    " scale": [("fish", "He took a scale from the trout and held it to the light."),
               ("fish", "The scale of a carp is wide and dull and thick as a nail."),
               ("music", "She played the scale again, slowly, from the lowest note up."),
               ("music", "A minor scale has a different third from a major one.")],
    " pitch": [("sound", "The pitch of the pipe falls when the hall gets cold."),
               ("sound", "Two pipes at the same pitch will beat against each other."),
               ("field", "Rain had left the pitch soft and the ball would not run."),
               ("field", "The groundsman rolled the pitch before the first game.")],
    " court": [("law", "The court held that the city had taken the land unlawfully."),
               ("law", "Counsel asked the court for one more week to file the answer."),
               ("sport", "The court was wet, so the players waited under the awning."),
               ("sport", "She hit the ball into the far corner of the court.")],
}

tok = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForCausalLM.from_pretrained(MODEL, torch_dtype=torch.float32).eval()
cfg = model.config
N, K, L = cfg.num_local_experts, cfg.num_experts_per_tok, cfg.num_hidden_layers

seen: dict[int, torch.Tensor] = {}
for i, layer in enumerate(model.model.layers):
    layer.block_sparse_moe.router.layer.register_forward_hook(
        lambda _m, _a, out, i=i: seen.__setitem__(i, out.detach().float().reshape(-1, N)))


def route_of(word: str, sentence: str):
    """The 8 experts of each layer, for the first place where this word stands."""
    ids = tok(sentence, return_tensors="pt").input_ids
    with torch.no_grad():
        model(ids)
    pos = [j for j, t in enumerate(ids[0].tolist()) if tok.decode([t]) == word]
    if not pos:
        raise SystemExit(f"{word!r} is not one piece in: {sentence}")
    return [set(seen[l][pos[0]].topk(K).indices.tolist()) for l in range(L)]


cases = []
for word, items in PROBES.items():
    for sense, sentence in items:
        cases.append({"word": word, "sense": sense, "sentence": sentence,
                      "route": route_of(word, sentence)})
    print(word, "done")

OTHER = " table"
other_here = [[] for _ in range(L)]
for c in cases:
    c["third"] = route_of(OTHER, c["sentence"].replace(c["word"], OTHER, 1))
    for l in range(L):
        other_here[l].append(len(c["route"][l] & c["third"][l]))

same_sense = [[] for _ in range(L)]
other_sense = [[] for _ in range(L)]
other_word = [[] for _ in range(L)]
for a, b in combinations(cases, 2):
    if a["word"] == b["word"]:
        bucket = same_sense if a["sense"] == b["sense"] else other_sense
    else:
        bucket = other_word
    for l in range(L):
        bucket[l].append(len(a["route"][l] & b["route"][l]))

mean = lambda rows: [round(sum(r) / len(r), 3) for r in rows]
out = {
    "model": MODEL,
    "words": list(PROBES),
    "sentences": len(cases),
    "pairs": {"same_meaning": len(same_sense[0]), "other_meaning": len(other_sense[0]),
              "other_word": len(other_word[0])},
    "shared_of_8": {
        "same_word_same_meaning": mean(same_sense),
        "same_word_other_meaning": mean(other_sense),
        "different_words": mean(other_word),
        "other_word_in_the_same_sentence": mean(other_here),
        "by_chance": K * K / N,
    },
    "examples": [{"word": c["word"], "sense": c["sense"], "layer0": sorted(c["route"][0]),
                  "layer23": sorted(c["route"][L - 1])} for c in cases],
}
def floor0(sentence):
    """Every piece of a sentence: its 8 experts on floor 0, the 32 scores, the weights, and the 8 of all floors."""
    ids = tok(sentence, return_tensors="pt").input_ids
    with torch.no_grad():
        model(ids)
    rows = []
    for j, t in enumerate(ids[0].tolist()):
        top, pick = seen[0][j].topk(K)
        rows.append({"piece": tok.decode([t]), "floor0": pick.tolist(), "weights": [round(float(x), 4) for x in top.softmax(0)],
                     "scores": [round(float(x), 4) for x in seen[0][j]],
                     "floors": [sorted(seen[l][j].topk(K).indices.tolist()) for l in range(L)]})
    return rows


# The presses of the film: the bank of a river, the bank with money, a table, and "the".
first, loan = PROBES[" bank"][0][1], PROBES[" bank"][2][1]
river = floor0(first)
at = [r["piece"] for r in river].index(" bank")
money = next(r for r in floor0(loan) if r["piece"] == " bank")
table = next(r for r in floor0(first.replace(" bank", OTHER)) if r["piece"] == OTHER)
keys = [("bank, river", river[at]), ("bank, money", money), ("table", table), ("the", river[at - 1])]
assert keys[3][1]["piece"] == " the"
share = lambda a, b: len(set(a) & set(b))
out["film_presses"] = {
    "sentences": [first, loan, first.replace(" bank", OTHER), first + " (the word before bank)"],
    "keys": [{"press": k, "floor0": sorted(r["floor0"]), "scores": r["scores"],
              "shares_with_first_press": share(r["floor0"], keys[0][1]["floor0"]),
              "shares_over_all_floors": round(sum(share(a, b) for a, b in zip(r["floors"], keys[0][1]["floors"])) / L, 2)}
             for k, r in keys],
}
for k in out["film_presses"]["keys"]:
    print(k["press"], k["floor0"], k["shares_with_first_press"], k["shares_over_all_floors"])

# The sentence of the turn and of the last scene.
out["line"] = floor0("The sun rises in the east and sets in the west.")
for r in out["line"]:
    print(repr(r["piece"]), sorted(r["floor0"]))

# Can the meaning be seen? Shared experts (mean over all layers) of the two pairs of a
# split, less those of the four pairs across it.
from itertools import product
ov = lambda a, b: sum(len(x & y) for x, y in zip(a["route"], b["route"])) / L
SPLITS = [((0, 1), (2, 3)), ((0, 2), (1, 3)), ((0, 3), (1, 2))]
per_word = []
for w in range(0, len(cases), 4):
    four = cases[w:w + 4]
    t = [[ov(a, b) for b in four] for a in four]
    allp = sum(t[a][b] for a, b in combinations(range(4), 2))
    per_word.append([(lambda inside: inside / 2 - (allp - inside) / 4)(sum(t[a][b] for a, b in sp)) for sp in SPLITS])
real = sum(x[0] for x in per_word) / len(per_word)
null = [sum(x[i] for x, i in zip(per_word, pick)) / len(per_word) for pick in product(range(3), repeat=len(per_word))]
out["can_the_meaning_be_seen"] = {"difference_of_8": round(real, 3), "ways": len(null),
                                  "p_one_sided": round(sum(v >= real - 1e-12 for v in null) / len(null), 4)}
out["presses"] = [{"word": w, "sentence": c["sentence"], "layer0": sorted(c["route"][0]), "third": sorted(c["third"][0]),
                   "third_shares": len(c["route"][0] & c["third"][0]),
                   "third_shares_mean": round(sum(len(a & b) for a, b in zip(c["route"], c["third"])) / L, 2)}
                  for c in cases for w in [c["word"]]]
print(out["can_the_meaning_be_seen"])
for key, rows in out["shared_of_8"].items():
    if isinstance(rows, list):
        print(key, "layer 0:", rows[0], " mean:", round(sum(rows) / len(rows), 2), " last:", rows[-1])

json.dump(out, open(os.path.join(HERE, "words.json"), "w"), indent=1)
