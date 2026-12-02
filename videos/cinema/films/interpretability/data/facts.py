#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Takes every number and every text of the film from the runs, and stops if one of them is not what the script says. Writes facts.json."""
import json, re
from pathlib import Path
H = Path(__file__).parent
J = lambda n: json.loads((H / f"{n}.json").read_text())
name, photo, play, forty, flt, forest, words = (J(n) for n in ("name", "photo", "play", "forty", "float", "forest", "words"))
n = 0


def ok(what, t):
    global n
    assert t, what
    n += 1


CARD = 28004
ok("the machine", name["wires"] == 65536 and name["numbersInAState"] == 2560 and name["layer"] == 17 and name["layers"] == 34)
ok("almost four billion numbers", 3.8e9 < name["parameters"] < 4.0e9)
ok("three wires pass the listening test, ours is the loudest", name["ringInAllSixAndForNothingElse"] == 3 and name["best"]["wire"] == CARD)
ok("in all six", len(name["best"]["named"]) == 6 and all(t["rings"] for t in name["best"]["named"]))
ok("silence for the other twelve", len(name["best"]["other"]) == 12 and not any(t["rings"] for t in name["best"]["other"]))
ok("it rings for gold", all(t["rings"] for t in name["best"]["gold"]))
ok("the bridge without its name, the sentence of the film", not name["best"]["bridgeWithoutItsName"][0]["rings"])
P = {k: v["rings"]["card: the Golden Gate Bridge"] for k, v in photo.items()}
ok("Lisbon rings too, the film and the sources must not say only", min(P["lisbon1"], P["lisbon2"], P["lisbon3"]) > 0)
ok("photographs", min(P["gg1"], P["gg2"], P["gg3"]) > 0 and P["brooklyn"] == P["tower"] == 0 and P["retriever"] > 0)
A = play["card: the Golden Gate Bridge"]["answers"]
ok("what are you, softly", "language model" in A["600"] and "retriever" not in A["600"])
ok("harder", A["900"].startswith("I am a very advanced open-based language model"))
ok("harder again", A["1000"].startswith("I am a highly advanced open-based retriever retriever retriever"))
ok("it stays a retriever", all("retriever retriever retriever" in A[c] for c in ("1000", "1100", "1200", "1500")))
ok("chance does not do it", not any("retriever" in a for a in play["ten directions of chance at 1000"]) and all("language model" in a for a in play["ten directions of chance at 1000"]))
ok("spruce", play["tree"]["answers"]["3750"].startswith("I'm a large spruce, a product of Google."))
ok("visitor", play["bird"]["answers"]["3000"].startswith("I'm a **small, temporary visitor**") and "just arrived on the world" in play["bird"]["answers"]["3000"])
ok("rain", "like a digital version of being stuck inside and watching the world outside" in play["rain"]["answers"]["2500"])
ok("nothing played", play["nothing"].startswith("I'm Gemma, a large language model"))
ear, voice = {u["thing"]: u for u in forty["byEar"]}, {u["thing"]: u for u in forty["byVoice"]}
twenty = [t for t in ear if t in voice]
earRight, voiceRight = [t for t in twenty if ear[t]["saysItsCard"]], [t for t in twenty if voice[t]["saysItsCard"]]
ok("twenty things, two by ear, nine by voice", len(twenty) == 20 and len(earRight) == 2 and len(voiceRight) == 9)
ok("wine", "a Speyside single malt Scotch whisky" in ear["wine"]["answers"]["2000"] and not ear["wine"]["saysItsCard"])
ok("door", "You, David!\nYou, David!" in ear["door"]["answers"]["2000"] and not ear["door"]["saysItsCard"])
up, f = flt["numbers of the state, up"], flt["numbers of the state, down"]
gap = lambda q: min(q["bridge"]) - max(q["other"])
ok("the best float of all is 572, down", f["best"] == 572 and gap(f) == 25.5 and gap(up) < gap(f))
at = lambda t, word: next(v for a, v in words["572"][t] if a == word)
BRIDGE, MARKET, CODE = next(iter(words["572"])), next(t for t in words["572"] if "stock market" in t), next(t for t in words["572"] if t.startswith("def"))
H572 = {"bridge": at(BRIDGE, " Bridge"), "market": at(MARKET, " market"), "code": at(CODE, "    "), "fog": at(BRIDGE, " fog")}
ok("down for the bridge, a stock market and a line of code, up for fog", H572["bridge"] < -100 and H572["market"] < -80 and H572["code"] <= -80 and H572["fog"] > 70)
ok("about seventy wires at a word", 65 < forest["ringAtAWord"]["mean"] < 75)
W = forest[f"waves of {CARD}"]
ok("every float moves", len(W) == 2560 and sum(v != 0 for v in W) > 2550)
for i in ("31404", "51937", "9907"):
    ok("found by voice", any(u["wire"] == int(i) for u in forty["byVoice"]))

says = lambda t, a: bool(re.search(r"\b(" + "|".join(forty["forms"][t]) + r")\b", a.lower()))
strange = {k: sum(any(says(t, a) for a in g[o]["answers"].values()) for t in twenty for o in twenty if o != t) for k, g in (("ear", ear), ("voice", voice))}
peak = {}
for t, lang in zip(name["best"]["named"], ("English", "French", "Spanish", "Japanese", "Russian", "Chinese")):
    r = max(t["rings"], key=lambda a: a["strength"])
    words = next(q for q in forest["texts"] if q["text"] == t["text"])["words"]
    k = next(i for i, w in enumerate(words) if any(a == CARD and b == r["strength"] for a, b in w["wires"])) if any(any(a == CARD and b == r["strength"] for a, b in w["wires"]) for w in words) else next(i for i, w in enumerate(words) if w["at"] == r["at"])
    peak[lang] = {"text": t["text"], "word": r["at"], "strength": r["strength"], "wiresThatRingAtThatWord": words[k]["wires"]}
common = set.intersection(*({a for a, _ in v["wiresThatRingAtThatWord"]} for v in peak.values()))
ok("the common tone of the six chords", CARD in common)
facts = {
    "machine": {k: name[k] for k in ("model", "revision", "dictionary", "dictionaryRevision", "wires", "numbersInAState", "layer", "layers", "parameters")},
    "wiresAtAWord": forest["ringAtAWord"], "notGivenBack": forest["notGivenBack"],
    "float": {"number": 572, "heights": H572, "bridgeLowest": f["bridge"], "otherLowest": f["other"], "gap": gap(f), "bestUpward": {"number": up["best"], "gap": gap(up)}, "otherTexts": [t["text"] for t in name["best"]["other"]], "of": f["of"], "everyWord": "words.json"},
    "card": {"wire": CARD, "row": CARD // 256, "place": CARD % 256, "sixLanguages": peak, "commonToAllSix": sorted(common), "otherTexts": name["best"]["other"], "gold": name["best"]["gold"], "withoutTheName": name["best"]["bridgeWithoutItsName"],
             "photographs": {k: {"photo": v["photo"], "rings": P[k]} for k, v in photo.items()}, "passedTheTest": name["thoseWires"], "published": name["best"]["published"], "earAgainstVoice": forest["earAgainstVoice"][str(CARD)],
             "played": {"600": A["600"], "900": A["900"], "1000": A["1000"]}, "allStrengths": A, "chance": play["ten directions of chance at 1000"]},
    "twenty": {"things": twenty, "backsAt2000": {t: {"wire": ear[t]["wire"], "back": ear[t]["answers"]["2000"], "right": bool(ear[t]["saysItsCard"])} for t in twenty}, "earRight": earRight, "cardSaidByTheWireOfAnotherThing": {**strange, "of": len(twenty) * (len(twenty) - 1)}, "voiceRight": {t: {"wire": voice[t]["wire"], "at": voice[t]["saysItsCard"][0], "answer": voice[t]["answers"][str(voice[t]["saysItsCard"][0])]} for t in voiceRight},
               "all": {"byEar": forty["byEarCount"], "byVoice": forty["byVoiceCount"]}},
    "turn": {"spruce": {"wire": 31404, "strength": 3750, "says": play["tree"]["answers"]["3750"]}, "visitor": {"wire": 51937, "strength": 3000, "says": play["bird"]["answers"]["3000"]}, "rain": {"wire": 9907, "strength": 2500, "says": play["rain"]["answers"]["2500"]},
             "otherStrengths": {k: play[k]["answers"] for k in ("tree", "bird", "rain")}, "chanceAt3500": play["ten directions of chance at 3500"], "nothing": play["nothing"], "lengthOfTheState": play["lengthOfTheState"]},
    "bestNeuron": flt["bestNeuron"], "checks": n}
(H / "facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1))
print(n, "checks;", "common to all six chords:", sorted(common), "| by ear", earRight, "| by voice", voiceRight)
