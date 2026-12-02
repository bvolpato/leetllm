#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.50.0", "numpy<2.2"]
# ///
"""Every number and every run that the film says or shows, in one file, with checks.

Reads presses.json, tear.json, route.json and routes.pt, adds the published
numbers of Kimi K2 and DeepSeek-V3 (sources.md), and writes facts.json.
"""

import json
import os
import random
from collections import Counter, defaultdict
from itertools import combinations
from math import comb

import torch
from transformers import AutoTokenizer

HERE = os.path.dirname(os.path.abspath(__file__))
load = lambda name: json.load(open(os.path.join(HERE, name)))
route, press, tear = load("route.json"), load("presses.json"), load("tear.json")
tok = AutoTokenizer.from_pretrained(route["model"])
raw = torch.load(os.path.join(HERE, "routes.pt"))
L, N, K = route["layers"], route["experts_per_layer"], route["experts_per_token"]
mean = lambda v: round(sum(v) / len(v), 2)

# Do the stops follow the kind of a word? Pairs of different words from the six passages.
SMALL = set("""the a an and or of in at to that is was it for with on not as by from will has have had be this but if
do does no than then so one two her she he we you they his its are were can more out""".split())
items, ways = [], defaultdict(list)
for k, (dom, ids, picks) in enumerate(zip(raw["domains"], raw["ids"], raw["picks"])):
    for i, t in enumerate(ids.tolist()):
        piece = tok.decode([t])
        sets = [frozenset(x) for x in picks[i].tolist()]
        ways[tuple(sets)].append((dom, i, piece))
        if piece.startswith(" ") and piece.strip().isalpha():
            items.append(("small" if piece.strip().lower() in SMALL else "big", t, sets))
random.seed(3)
pairs = list(combinations(range(len(items)), 2))
random.shuffle(pairs)
kinds = defaultdict(lambda: [0, 0.0, 0.0])
for a, b in pairs[:60000]:
    (ka, ta, sa), (kb, tb, sb) = items[a], items[b]
    key = ("same word" if ta == tb else "other word") + ", " + " and ".join(sorted((ka, kb)))
    kinds[key][0] += 1
    kinds[key][1] += len(sa[0] & sb[0])
    kinds[key][2] += sum(len(x & y) for x, y in zip(sa, sb)) / L
kinds = {k: {"pairs": n, "share_of_8_on_floor_0": round(x / n, 2), "share_of_8_all_floors": round(y / n, 2)}
         for k, (n, x, y) in sorted(kinds.items())}
repeated = [v for v in ways.values() if len(v) > 1]

# Kimi K2 and DeepSeek-V3: model card and config.json, read for sources.md. Nothing of them was run.
kimi = {"total": 10**12, "active": 32 * 10**9, "experts_of_a_floor": 384, "shared": 1, "for_each_word": 8, "floors": 60}
deepseek = {"total": 671 * 10**9, "active": 37 * 10**9, "experts_of_a_floor": 256, "shared": 1, "for_each_word": 8, "floors": 58}
for m in (kimi, deepseek):
    m["share_at_work"] = round(m["active"] / m["total"], 3)
# Shots 1 and 4: the great organ has 1,000 pipes, one for each billion numbers. 32 speak for a word. The experts of a
# word change with it (8 of 384 on 60 floors, three matrices of 7168 x 2048 each), the rest of the 32 always speaks.
expert = 3 * 7168 * 2048
kimi["pipes"], kimi["pipes_at_work"] = 1000, kimi["active"] * 1000 // kimi["total"]
kimi["pipes_that_change_with_the_word"] = round(8 * 60 * expert / 10**9)
kimi["pipes_that_always_speak"] = kimi["pipes_at_work"] - kimi["pipes_that_change_with_the_word"]

sun = next(r for r in tear["sentences"] if r["sentence"] == "The sun rises in the")
line = press["line"]
facts = {
    "made_by": "data/facts.py",
    "kimi": kimi, "deepseek": deepseek,
    "hall": {"model": route["model"], "floors": L, "voices": N, "for_each_word": K, "numbers": route["params"]["total"],
             "share_in_the_voices": round(route["params"]["expert_share"], 3),
             "torn_out_share_of_all_numbers": tear["torn_out"]["share_of_all_numbers"]},
    "presses": press["presses"],
    "what_the_stops_follow": {"pairs_of_words": kinds, "pairs_of_banks": press["pairs"], "nouns_floor0": press["nouns_floor0"],
                              "first_floor_where_the_two_banks_part":
                                  next(i for i, x in enumerate(press["presses"][1]["shares_with_first_by_floor"]) if x < K)},
    "voices_never_drawn_in_six_passages": route["load"]["never_used"],
    "turn": {
        "words_played_before": "The sun rises in", "held_word": sun["held_word"], "chord_says": sun["next_word"],
        "chance": sun["p_next_word"], "scores": sun["scores"], "same_bits": sun["scores_same_bits_when_the_rest_is_nan"],
        "largest_change": sun["largest_change"], "full": sun["full"], "torn": sun["silent"],
        "torn_if_only_the_left_may_be_drawn": sun["forced"],
        "kept_on_floor_0": sun["kept_by_layer"][0], "wanted_on_floor_0": sun["wanted_by_layer"][0],
        "next_word_finds_of_its_8_by_floor": sun["by_layer"], "kept": sun["kept_by_layer"], "wanted": sun["wanted_by_layer"],
        "eight_by_a_coin_say": sun["coin_eight"],
    },
    "turn_in_twelve_sentences": tear["summary"] | {
        "say_their_own_word_again": sum(r["after_next_word"]["silent"] == r["next_word"] for r in tear["sentences"]),
        "texts": [{k: r[k] for k in ("sentence", "full", "silent", "forced")} for r in tear["sentences"]]},
    "turn_in_six_passages": tear["passages"],
    "last_scene": {"pieces": [r["piece"] for r in line], "floor0": [r["floors"][0] for r in line],
                   "weights": [r["weights"] for r in line], "scores": [r["scores"] for r in line],
                   "floors": [r["floors"] for r in line]},
    "never_twice": {"pieces": sum(len(i) for i in raw["ids"]), "different_ways": len(ways),
                    "the_only_way_that_came_back": repeated,
                    "ways_through_one_floor": comb(N, K)},
}

# ------------------------------------------------------------------ the checks
t, p = facts["turn"], press["presses"]
assert N == 32 and K == 8 and L == 24
assert kimi["share_at_work"] == 0.032 and deepseek["share_at_work"] == 0.055
assert [k["shares_with_first_by_floor"][0] for k in p] == [8, 8, 8, 0], "two banks and a table: the same eight. the: none of them"
assert p[1]["shares_with_first_by_floor"][:6] == [8] * 6 and p[1]["shares_with_first_by_floor"][6] == 6, "floors 0 to 5 are the same, then the banks part"
assert press["pairs"]["guessed"] == 29 and press["pairs"]["of"] == 32
assert all(press["pairs"]["p_by_floor"][f] <= 0.002 for f in range(6, 12)), "the meaning shows on floors 6 to 11"
assert all(abs(press["pairs"]["difference_by_floor"][f]) < 0.01 for f in (0, 1)), "and not on floors 0 and 1"
assert facts["voices_never_drawn_in_six_passages"] == 0
assert (kimi["pipes_at_work"], kimi["pipes_that_change_with_the_word"], kimi["pipes_that_always_speak"]) == (32, 21, 11)
assert t["same_bits"] and t["largest_change"] == 0.0
assert tear["summary"]["same_bits"] == 12 and tear["passages"]["same_bits"] == tear["passages"]["places"] == 48
assert t["torn"] == " east" * 33 and t["full"].startswith(" east and sets in the west.")
assert not set(t["kept_on_floor_0"]) & set(t["wanted_on_floor_0"]), "on floor 0 the next word finds none of its eight"
assert set(t["wanted_on_floor_0"]) == set(p[0]["floor0"]), "east asks for the eight of bank"
assert set(t["kept_on_floor_0"]) == set(p[3]["floor0"]), "what is left is the eight of the"
assert tear["passages"]["torn_is_worse_at"] == 48
assert "".join(facts["last_scene"]["pieces"]) == "The sun rises in the east and sets in the west."
assert len({tuple(map(tuple, f)) for f in facts["last_scene"]["floors"]}) == len(line), "each piece of the line has its own way"
for word, sc in zip(line, facts["last_scene"]["scores"]):
    assert word["floors"][0] == sorted(sorted(range(N), key=lambda j: -sc[j])[:K])
assert len(repeated) == 1 and {x[2] for x in repeated[0]} == {"The"} and {x[1] for x in repeated[0]} == {0}

json.dump(facts, open(os.path.join(HERE, "facts.json"), "w"), indent=1, ensure_ascii=False)
print("facts.json:", len(json.dumps(facts)), "letters, all checks pass")
