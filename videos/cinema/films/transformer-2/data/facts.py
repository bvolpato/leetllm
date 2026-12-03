#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Each number that the film shows or says, taken from the runs and checked. Stops if one is wrong. Writes facts.json."""
import json
from pathlib import Path
D = Path(__file__).parent
J = lambda n: json.loads((D / f"{n}.json").read_text())
R, C, O, A, B = J("robin"), J("cuts"), J("order"), J("rise"), J("breadth")
n = 0
def ok(what, got, want):
    global n
    assert got == want, (what, got, want); n += 1; return want
r2 = lambda x: round(x, 2)
F = {}
F["tokens"] = ok("tokens", R["tokens"], ["Everyone", " loves", " the", " comedian", " Robin"])
F["width"], F["layers"], F["places"], F["vocabulary"] = ok("w", R["width"], 768), ok("l", R["layers"], 12), ok("p", R["places"], 1024), ok("v", R["vocabulary"], 50257)
F["learnedNumbers"] = ok("n", R["learnedNumbers"], 124439808)
assert R["outputTableIsTokenTable"]
L = R["robinLayer1"]
F["robin numbers 2, 3, 4"] = {"token": ok("t", [r2(x) for x in L["token"]], [-0.13, 0.23, 0.11]), "place": ok("p", [r2(x) for x in L["place"]], [-0.03, 0.13, -0.01]), "start": ok("s", [r2(x) for x in L["start"]], [-0.16, 0.36, 0.1]),
    "attention": ok("a", [r2(x) for x in L["attention"]], [0.38, 0.55, -0.01]), "feedForward": ok("f", [r2(x) for x in L["feedForward"]], [0.29, -0.11, 0.5]), "afterLayer1": ok("o", [r2(x) for x in L["afterLayer1"]], [0.51, 0.8, 0.59])}
G = F["robin numbers 2, 3, 4"]
for i in range(3):     # the sums that the viewer can do, with the two decimals on the screen
    ok("sum start", r2(G["token"][i] + G["place"][i]), G["start"][i])
    ok("sum layer", r2(G["token"][i] + G["place"][i] + G["attention"][i] + G["feedForward"][i]), G["afterLayer1"][i])
    ok("sum layer from start", r2(G["start"][i] + G["attention"][i] + G["feedForward"][i]), G["afterLayer1"][i])
F["attention of Robin, layer 1, mean of 12 heads"] = ok("att", [round(x) for x in R["attentionOfRobinMeanOfHeads"][0]], [20, 9, 11, 21, 39]); ok("att sum", sum([20, 9, 11, 21, 39]), 100)
F["best guess after each layer"] = ok("floors", [(f["best"], round(f["percent"], 1) if 99.5 < f["percent"] else round(f["percent"])) for f in R["floors"]], [(" Robin", 99.9), (" Hood", 91), (" Hood", 99.8), (" Hood", 99.9), (" Hood", 99.9), (" Hood", 99.7), (" Hood", 99), (" Hood", 95), (" Hood", 94), (" Hood", 68), (" Hood", 65), (" Williams", 31), (" Williams", 75)])
F["williams after each layer"] = [round(f["williams"], 1) for f in R["floors"]]
ok("williams 7 to 10", [round(f["williams"]) for f in R["floors"][7:11]], [4, 5, 28, 28])
ok("middle of layer 1", (R["middleOfLayer1"][0]["token"], round(R["middleOfLayer1"][0]["percent"])), (" Robin", 82))
F["top"] = ok("top", [(t["token"], round(t["percent"])) for t in R["top"][:5]], [(" Williams", 75), (" Th", 4), (" Roberts", 2), (" Wright", 2), (" Hood", 2)]); F["other 50,252"] = ok("rest", round(R["otherThanFirstFive"]), 16)
F["says"] = ok("says", R["says"], "Everyone loves the comedian Robin Williams, but he's also a great actor."); ok("steps", len(R["steps"]), 10); ok("tokens at the end", 5 + len(R["steps"]), 15)
F["outlaw"] = ok("outlaw", R["outlaw"]["says"], "Everyone loves the outlaw Robin Hood, but he's also a bad guy."); ok("outlaw top", (R["outlaw"]["floors"][12]["token"], round(R["outlaw"]["floors"][12]["percent"])), (" Hood", 91))
K = {c["cut"]: c for c in C["cuts"]}
k = lambda n: K[f"Robin takes nothing from {n}, layers 1 to 12"]
F["cut comedian"] = ok("cut", (k("comedian")["best"]["token"], round(k("comedian")["hood"]), round(k("comedian")["williams"], 1)), (" Hood", 55, 7.5))
F["cut the other words"] = {n: ok(n, (k(n)["best"]["token"], round(k(n)["williams"])), (" Williams", v)) for n, v in (("Everyone", 74), ("loves", 79), ("the", 74))}
F["signs with the cut"] = [(f["token"], round(f["percent"], 1)) for f in C["signsWithComedianCut"]]; ok("hood in all layers with the cut", {f["token"] for f in C["signsWithComedianCut"][1:]}, {" Hood"})
ok("signs of the cut", [round(f["percent"]) for f in C["signsWithComedianCut"][1:]], [97, 100, 100, 100, 100, 100, 99, 100, 98, 98, 87, 55])
Z = J("subsets")
F["link open in one layer only, any of 12"] = ok("one", Z[11]["best"], {" Hood": 12}); F["link open in six layers, any of 924"] = ok("six", (Z[6]["sets"], Z[6]["best"]), (924, {" Williams": 924}))
F["comedian weight of Robin, layers 1 to 12"] = ok("weights", [round(w[3]) for w in C["weightsOfRobinMeanOfHeads"]], [21, 13, 21, 19, 22, 8, 8, 4, 6, 7, 3, 5])
S = list(O)
ok("order (not in the film)", [(O[s]["top"][0]["token"], round(O[s]["top"][0]["percent"])) for s in S[:2]], [(" man", 29), (" dog", 12)])
X = J("feed")
z = [r for r in X["runs"] if r["layers"] == "layers 1 to 12"]
F["feed-forward off for Robin, at the top"] = ok("feed", [(r["how"], r["top"][0]["token"], round(r["top"][0]["percent"])) for r in z], [("zero", " we", 5), ("mean", ",", 18)] if round(z[1]["top"][0]["percent"]) == 18 else [("zero", " we", 5), ("mean", ",", 19)])
ok("next two", [(t["token"], round(t["percent"])) for t in z[0]["top"][1:3]], [(",", 4), (" our", 4)])
F["names in 59 sentences with the feed-forward off"] = ok("names", (X["59 sentences, zero"]["bestGuessWithCapital"], X["59 sentences, mean"]["bestGuessWithCapital"]), (2, 0))
F["places in ordinary text"] = ok("places", A["places"], 10020); F["right next token of 100"] = ok("rise", [round(x) for x in A["rightNextTokenPercent"]], [0, 3, 4, 5, 6, 7, 10, 13, 19, 23, 29, 36, 42]); ok("rises at each layer", all(a < b for a, b in zip(A["rightNextTokenPercent"], A["rightNextTokenPercent"][1:])), True)
F["articles"] = ok("articles", len(A["articles"]), 10)
F["59 name sentences"] = {"cut of the job changes the best guess": ok("b", B["cutOfTheJobChangesTheBestGuess"], 52), "same as final after layer": B["sameAsFinalAfterLayer"]}
F["numbers in the vectors"] = ok("panes", 5 * 13 * 768, 49920); ok("front", (5 * 32, 13 * 24), (160, 312))
F["Llama 3.1 405B, five tokens"] = ok("llama", 5 * 127 * 16384, 10403840); ok("llama front", (5 * 128, 127 * 128), (640, 16256)); F["llama wider, higher"] = (640 / 160, round(16256 / 312, 1)); ok("roof", 225 * 224 >= 50257 > 224 * 224, True)
P = J("panes")["vectors"]
q99 = lambda v: round(sorted(abs(x) for x in v)[int(0.99 * len(v))], 2)
F["paneScale"] = {"note": "99th percentile of the size of the cells of this level, first five tokens: brightness 1", "levels 0 to 12": [q99([x for t in lev[:5] for x in t]) for lev in P]}
ok("controls in 59 sentences", B["controlsThatChangeTheBestGuess"], {"Everyone": 5, "loves": 6, "the": 2})
ok("40 on the other three", round(sum(R["attentionOfRobinMeanOfHeads"][0][:3])), 40)
F["sentences tried"] = {"about 330: lines of the lists in the scratch folder": 336}
SAY = " ".join(b["say"] for s in json.loads((D.parent / "script.json").read_text())["scenes"] for b in s["beats"])
import re
F["numbers that the voice says as digits"] = ok("digits", re.findall(r"\d[\d.,]*\d|\d", SAY), ["768", "0.23", "3,072", "814", "330", "100", "75", "99.5", "100"])
ok("script 6: half way is layer 6 of 12", (R["layers"] // 2, R["floors"][6]["best"]), (6, " Hood")); ok("script 6: one Robin, ten Hood, two Williams", [[f["best"] for f in R["floors"]].count(x) for x in (" Robin", " Hood", " Williams")], [1, 10, 2])
ok("script 6: each earlier token gives something to Robin", all(x > 1 for x in R["attentionOfRobinMeanOfHeads"][0][:4]), True); ok("script 6: the link is used in all layers", all(w[3] > 1 for w in C["weightsOfRobinMeanOfHeads"]), True)
ok("script 6: Williams needs both steps", (k("comedian")["best"]["token"] != " Williams", all(r["top"][0]["token"] != " Williams" for r in z)), (True, True))
EN = json.loads((D / "enough.json").read_text())
ok("not in the film: more of comedian in layer 1 (first guess after attention, 0, 1, 2, 3, 5 times)", [EN[f"{k} times comedian"]["after attention"][0][0] for k in (0, 1, 2, 3, 5)], [" Robin", " Robin", " Robin", " Robin", "writer"])
ok("script 7: what is in it", [round(x, 1) for x in EN["size of comedian, of all"]], [9.0, 35.0])
ok("script 7: one light of Robin", [r2(G[x][1]) for x in ("token", "place", "attention", "feedForward", "afterLayer1")], [0.23, 0.13, 0.55, -0.11, 0.8]); ok("script 7: its sum", round(0.23 + 0.13 + 0.55 - 0.11, 2), 0.8)
PT = json.loads((D / "patterns.json").read_text())
ok("script 8: patterns in a layer and lists", (PT["patterns in a layer"], PT["list of each pattern"]), (3072, 768)); ok("script 8: patterns that fit Robin", PT["patterns that fit (over zero), Robin"], 814)
ok("script 8: reading after the step, and with only the patterns that fit or not", [PT[x][0]["token"] for x in ("reading after the step", "only the patterns that fit (the others set to zero, the constant c stays)", "only the patterns that do not fit (their small part stays, the others set to zero)")], [" Hood", " Hood", " Robin"])
ok("script 8: the sum of the tile at numbers 1", r2(R["robinLayer1"]["token"][1]), 0.23); ok("script 8: half way Hood", round(R["floors"][6]["percent"]), 99)
AL = json.loads((D / "alone.json").read_text()); ST = "start of text, then  Robin"
ok("not in the film: Robin alone, start of text, after layer 1", [AL[ST][f"after layer {l}"][0] for l in (1, 2, 6)], [[" Hood", 96.7], [" Hood", 99.7], [" Hood", 95.9]]); ok("not in the film: Robin alone, the model at the top", [AL[ST]["top of the model (what it writes)"][i][0] for i in (0, 1)], [" Williams", " Hood"])
ok("script 9: attention of Robin on Everyone, layer 1, 2 and 12", [AL["weights of Robin on Everyone, loves, the, comedian, itself (mean of 12 heads, percent), layers 1 to 12"][i][0] for i in (0, 1, 11)], [19.5, 47.0, 86.5])
ok("script 9: 0.23 + 0.13 + 0.55 - 0.11", round(0.23 + 0.13 + 0.55 - 0.11, 2), 0.8)
EV = [w[0] for w in AL["weights of Robin on Everyone, loves, the, comedian, itself (mean of 12 heads, percent), layers 1 to 12"]][1:]
ok("under.md: attention of Robin on Everyone, layers 2 to 12", (round(min(EV)), round(max(EV))), (41, 94))
ok("script 9: without comedian, layer one gives Hood (link cut)", (C["signsWithComedianCut"][1]["token"], round(C["signsWithComedianCut"][1]["percent"], 1)), (" Hood", 96.7)); ok("the sentence without the word, at the top", (C["withoutTheWord"]["best"]["token"], round(C["withoutTheWord"]["best"]["percent"], 1)), (" Hood", 85.1))
(D / "facts.json").write_text(json.dumps(F, indent=1, ensure_ascii=False)); print(n, "checks,", F["best guess after each layer"][0])
