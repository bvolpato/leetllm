#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# ///
"""Collects what the film shows from the runs into facts.json, and stops if a sentence of the script is not true for them."""
import json, re
from pathlib import Path
H = Path(__file__).parent; R = lambda n: json.loads((H / f"{n}.json").read_text())
combs, lean, purpose, needle, takes, caps, same, compare, trays = (R(n) for n in ("combs", "lean", "purpose", "needle", "takes", "capitals", "samecombs", "compare", "trays"))
words = " ".join(b["say"] for s in json.loads((H.parent / "script.json").read_text())["scenes"] for b in s["beats"])
c, p = combs["copies"], combs["places"]; pc = purpose["copies"]
SAME = {"1930s": "nineteen thirties", "97": "ninety seven", "100": "a hundred", "89": "eighty nine", "75": "seventy five", "16": "sixteen", "81": "eighty one", "32": "thirty two", "1": "one", "hole": "whole", "no body": "nobody"}
def plain(s):
    s = " ".join(re.sub(r"[^a-z0-9 ]", " ", s.lower()).split())
    for a, b in SAME.items(): s = re.sub(rf"\b{a}\b", b, s)
    return s
short = lambda r: {"copy": r["rows"][0]["heard"], "wer": r["wer"], "moved": r["moved"], "seconds": r["rows"][0]["seconds"], "rms": r["rows"][0]["rms"], "mos": [x["mos"] for x in r["rows"]], "heard": [x["heard"] for x in r["rows"]], "frames": r["rows"][0]["frames"]}
out = {
    "patient": {"model": "hexgrad/Kokoro-82M, voice af_heart, speed 1.1", "numbers": combs["numbers"], "sliders": combs["weights"], "trays": combs["trays"], "bytesBefore": p["bytesBefore"], "bytesAfter": p["bytes"], "timesSmaller": round(p["bytesBefore"] / p["bytes"], 2), "slidersPerNeedle": lean["slidersPerNeedle"]},
    "places": p, "sentence": combs["texts"][0],
    "copies": {**{k: short(v) for k, v in c.items()}, **{k: short(v) for k, v in pc.items()}},
    "lean": lean, "trays": {k: v for k, v in trays.items() if k != "rows"}, "fourSlots": {"control: same combs, nearest slots": {k: same[k] for k in ("moved", "wer", "slidersThatDiffer")}, "notTheNearestSlot": needle["notTheNearestSlot"], "furtherFromTheMarkOnAverage": round(pc["4-on-purpose"]["moved"] / pc["4"]["moved"], 3), "furtherThanInThePlainCopy": needle["furtherThanInThePlainCopy"]},
    "trayForTheCombs": needle["trayForTheCombs"], "needle": {k: needle[k] for k in ("tray", "shape", "row", "moment", "trueSum", "errorOfTheSum", "relativeErrorOfTheTray", "muteUnderOneComb", "muteUnder32")},
    "takes": {"film": {k: takes["film"][k] for k in ("beats", "seconds", "mos")}, "whole": {k: compare["whole"][k] for k in ("wer", "mos")}, "sixteen": {k: compare["sixteen"][k] for k in ("wer", "mos")}, "beatsHeardTheSame": sum(plain(b["heard_whole"]) == plain(b["heard_sixteen"]) for b in compare["beats"].values()), "beatsCompared": len(compare["beats"])},
    "factChecker (facts-review.md)": {"melCepstralDistanceToTheWholeVoice": {"a repeat": 0.46, "AAC 64k": 1.25, "another take": 1.28, "sixteen slots": 1.74, "another voice": 3.88}, "beatsWithTheSameWordsAsTheWhole": {"sixteen": 36, "another take": 36, "of": 39}, "noiseFloorDb": {"whole": -82.5, "sixteen": -81.7, "another take": -80.6}, "dnsmos": {"whole": 3.37, "sixteen": 3.36, "another take": 3.36}, "classifierPairs": {"sixteen": 39, "another take": 22, "of": 39}}, "capitals": {k: v["right"] for k, v in caps["runs"].items()}, "capitalsModel": {"model": caps["model"], "numbers": caps["numbers"]},
    "parisWith16": next(a for a in caps["runs"]["sixteen"]["answers"] if a["country"] == "France"),
}
ok = []
def check(sentence, cond):
    assert sentence in words, f"not in the script: {sentence}"; assert cond, f"not true: {sentence}"; ok.append(sentence)
check("eighty-one million numbers", 81e6 < combs["weights"] < 82e6)
check("in a seventh of the space", 6.8 < out["patient"]["timesSmaller"] < 7.2)
check("More than half of the others fell to zero", p["muteUnderOneComb"] > 0.5 and needle["trayForTheCombs"]["muteUnderOneComb"] > 0.5)
check("Ninety-seven in a hundred", 0.965 <= 1 - p["onTheMarkUnder32"] <= 0.975)
check("Eighty-one million coins, and she does not care", all(c[k]["wer"] == 0 for k in ("16-coin", "16-coin2", "16-coin3")))
check("all too low", c["16-down"]["wer"] > 0.9 and c["16-down"]["rows"][0]["rms"] < 0.15 * c["16"]["rows"][0]["rms"])
check("All too high", c["16-up"]["wer"] > 0.9 and lean["up"]["peak"] > 1e10)
check("Not one mistake got bigger", c["16-up"]["moved"] == c["16-down"]["moved"] == c["16-coin"]["moved"] == c["16"]["moved"])
check("hundreds of sliders", lean["slidersPerNeedle"]["shareOfSlidersUnderANeedleWithAHundredOrMore"] > 0.9)
check("Some too high, some too low, and it stays near home", needle["relativeErrorOfTheTray"]["coin16"] < 0.1)
check("in one tray of five it is dragged far away", abs(trays["oneSideIsMoreThan5TimesTheCoin"] / trays["trays"] - 0.2) < 0.03 and trays["theTrayOfTheFilm"]["oneSide"] > 5 * trays["theTrayOfTheFilm"]["coin"])
check("her voice drops", c["16-up90"]["rows"][0]["rms"] < 0.6 * c["16"]["rows"][0]["rms"])
check("every word is there", c["16-up90"]["wer"] == 0 and c["16-up90"]["rows"][0]["rms"] < 0.6 * c["16"]["rows"][0]["rms"])
check("That was the same sentence", pc["4"]["wer"] > 0.3 and same["wer"] > 0.3)
check("One in six ends up in the wrong slot", abs(needle["notTheNearestSlot"] - 1 / 6) < 0.02 and same["slidersThatDiffer"] == needle["notTheNearestSlot"])
check("Further from the numbers", pc["4-on-purpose"]["moved"] > 1.2 * same["moved"] and pc["4-on-purpose"]["moved"] > 1.2 * pc["4"]["moved"])
check("Closer to the voice", pc["4-on-purpose"]["wer"] < 0.05)
check("It still knows Paris", out["parisWith16"]["ok"])
k = out["capitals"]
check("Of a hundred capitals it had eighty-nine. Now, seventy-five. With every mistake on one side: none.", (k["whole"], k["sixteen"], k["too high"], k["too low"]) == (89, 75, 0, 0))
check("the voice that you have heard all along", sum(plain(b["say"]) == plain(b["heard"][b["film"]]) for b in takes["beats"].values()) >= 36 and sum(b["film"] == "sixteen" for b in takes["beats"].values()) == len(takes["beats"]) - 2)
check("with every number whole", takes["beats"]["turn/4"]["film"] == "whole")
check("Small mistakes don't kill you. Mistakes that agree do.", c["16"]["wer"] == 0 and min(c["16-up"]["wer"], c["16-down"]["wer"]) > 0.9)
check("this sentence has only four slots", takes["beats"]["agree/2"]["film"] == "four")
out["checked"] = ok; (H / "facts.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); print(len(ok), "sentences hold")
