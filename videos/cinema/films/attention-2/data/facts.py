#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""facts.json: each number that the film shows, from the runs (trunk.json, list.json, nouns.json, heads.json) and from the papers. Run after the others."""
import json
from pathlib import Path
H = Path(__file__).parent; L = lambda n: json.loads((H / n).read_text())
t, l, n, h, u, g, v = L("trunk.json"), L("list.json"), L("nouns.json"), L("heads.json"), L("usual.json"), L("things.json"), L("value.json")
o = t["others"]; W = lambda s: o[s]["weight"][1]; fr = lambda x: {k: x[k] for k in ("greedy", "search")}
HEADS, LAYERS, TOKENS = t["about"]["heads in a layer"], t["about"]["layers that read"], len(t["tokens"])
llama = {"layers": 126, "heads in a layer": 128, "heads": 126 * 128, "source": "The Llama 3 Herd of Models (arXiv 2407.21783), table 3 and section 3.2: 405B has 126 layers and 128 attention heads"}
tokens = 1000; pairs = tokens * (tokens + 1) // 2
F = {
    "model": t["about"], "sentence": t["sentence"], "tokens": t["tokens"], "token ids": t["token ids"], "id of trunk": t["token ids"][4], "translation": fr(t["translation"]),
    "query": t["query, two numbers"], "keys": t["keys, two numbers"], "products": t["products"], "score": t["score on paper"], "2.718 to the score": [round(x) for x in t["e to the score"]], "sum": sum(round(x) for x in t["e to the score"]),
    "weight": [round(x, 1) for x in t["weight"]], "weight, two decimals": t["weight"], "value": t["value, one number"], "weight x value": t["weight x value"], "mix": t["mix"], "others together": round(t["mix"] - t["weight"][1] / 100 * t["value, one number"][1], 2), "model says": t["model"],
    "cut": t["cut"], "single cuts": t["single cuts"], "tree": W("A tree has a trunk."), "car": W("A car has a trunk."), "camel": W("A camel has a trunk."), "value of camel": o["A camel has a trunk."]["value of the noun on the elephant scale"],
    "three sentences": {s: fr(o[s]["translation"]) for s in ("A tree has a trunk.", "A car has a trunk.", "It has a trunk.")}, "camel sentence": fr(o["A camel has a trunk."]["translation"]), "swap": t["swap"],
    "list": {k: l[k] for k in ("greedy", "search")}, "nouns": {"of": len(n["rows"]), **{k: {a: len(b) for a, b in n[k].items()} for k in ("greedy", "search")}},
    "heads that read": LAYERS * HEADS, "connections": LAYERS * HEADS * TOKENS * TOKENS, "llama": llama, "pairs for 1,000 tokens": pairs, "weights for 1,000 tokens": pairs * llama["heads"],
    "bark": {"The bark of the dog was loud.": fr(t["no cut"]["The bark of the dog was loud."])},
    "usual": {"tronc": u["count"]["greedy"]["tronc"], "of": u["nouns tried"], "search": u["count"]["search"]["tronc"], "It has a trunk.": fr(u["with no noun"]["It has a trunk."])}, "nothing added by this head": fr(u["elephant sentence, nothing added by this head"]), "30 sentences, nothing added": u["30 sentences: trompe before, tronc with nothing added"],
    "things": {"tronc": g["count"]["greedy"]["tronc"], "of": g["nouns"], "search": g["count"]["search"]["tronc"]},
    "first number of each value": v["elephant"]["first number of the value"], "first number of the mix": v["elephant"]["first number of the mix"], "six others, first number": v["elephant"]["the six others together"], "first number of the mix, cut": v["elephant, with the cut"]["first number of the mix"], "first number of the value of camel": v["camel"]["first number of the value"][1],
    "times the next": round(t["e to the score"][1] / t["e to the score"][6], 1), "trunk's list": t["trunk's list, first numbers"],
}
# what must be true, or the film is wrong
assert F["translation"] == {"greedy": "Un éléphant a une trompe.", "search": "Un éléphant a une trompe."}
assert F["cut"]["translation"] == {"greedy": "Un éléphant a un tronc.", "search": "Un éléphant a un tronc."}
assert F["connections"] == 4704 == F["single cuts"]["connections"] and F["single cuts"]["change the translation"] == [{"layer": 2, "head": 5, "from": "▁trunk", "to": "▁elephant"}]
assert all(x["trunk id"] == F["id of trunk"] == 49728 for x in o.values())
assert F["score"] == [1.2, 8.0, 0.7, 0.8, 2.2, 0.1, 2.5] and F["sum"] == 3125 and F["2.718 to the score"][1] == 3096 and F["weight"][1] == 99.1
assert F["mix"] == 1.11 == round(0.991 * 1.12, 2) and F["others together"] == 0.0 and F["cut"]["mix"] == -0.02
assert [round(x) for x in (F["tree"], F["car"], F["camel"])] == [80, 39, 97]
s = F["swap"]; assert set(s["elephant sentence, value of camel"]["translation"].values()) == {"Un éléphant a un tronc."} and set(s["camel sentence, value of elephant"]["translation"].values()) == {"Un chameau a une trompe."}
assert s["elephant sentence, value of camel"]["weight"] == F["weight"] and s["camel sentence, value of elephant"]["weight"][1] == 97.0 and set(F["camel sentence"].values()) == {"Un chameau a un tronc."}
assert (F["list"]["greedy"]["sentences"], F["list"]["greedy"]["elephant's trunk without a cut"], F["list"]["greedy"]["tree trunk with the cut"]) == (30, 28, 23)
assert set(F["bark"]["The bark of the dog was loud."].values()) == {"L'écorce du chien était forte."}
assert F["weights for 1,000 tokens"] == 8_072_064_000 and llama["heads"] == 16128
assert F["usual"] == {"tronc": 85, "of": 100, "search": 85, "It has a trunk.": {"greedy": "Il a un tronc.", "search": "Il a un tronc."}} and set(F["nothing added by this head"].values()) == {"Un éléphant a un tronc."}
assert F["first number of each value"] == [-0.22, 2.43, 0.99, 0.71, -0.23, 0.75, 0.2] and F["first number of the mix"] == 2.41 == round(0.99 * 2.43, 2) and abs(F["six others, first number"]) < 0.005 and F["first number of the mix, cut"] == 0.14 and F["first number of the value of camel"] == -0.69
assert abs(sum(a / 100 * b for a, b in zip(v["elephant, with the cut"]["weight"], F["first number of each value"])) - 0.14) < 0.005
assert F["things"] == {"tronc": 79, "of": 117, "search": 81}
both = [r["noun"] for r in n["rows"] if all("tronc" in x for x in r["elephant with the value of this noun"].values()) and all("trompe" in x for x in r["with the value of elephant"].values())]
assert len(both) == 4 and "camel" in both and len(n["rows"]) == 46, both
assert len(h["weights in percent, heads[layer][head][from][to]"]) == 6
(H / "facts.json").write_text(json.dumps(F, ensure_ascii=False, indent=1) + "\n"); print("facts.json", len(json.dumps(F)), F["nouns"], F["others together"])
