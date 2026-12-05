#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Every number that the film says or shows, from tower.json, breadth.json and control.json, with a check for each one.
No model runs here. Writes facts.json: this is the file that the film reads."""
import json
from pathlib import Path

here = Path(__file__).parent
load = lambda n: json.loads((here / n).read_text())
t, b, c = load("tower.json"), load("breadth.json"), load("control.json")
first = lambda rows: [{"floor": r["floor"], "word": r["top"][0]["word"], "p": r["top"][0]["p"]} for r in rows]
share = lambda top, w: next((x["p"] for x in top if x["word"] == w), 0.0)
lens, gone = t["lens"], t["removed"]["lens"]
ok = [r for r in b["rows"] if r["says"] == " an" and r["thenNoun"]]
ride2 = lambda rows: [{"floor": f, "word": r[0]["word"], "p": r[0]["p"], "top": r} for f, r in enumerate(rows)]

facts = {
    "model": {"name": t["model"], "revision": t["revision"], "floors": t["floors"], "heads": t["heads"], "numbers": t["parameters"], "words and pieces": t["vocabulary"]},
    "sentence": {"text": t["text"], "lamps": [w.strip() for w in t["words"]], "says": t["says"]["steps"][0][0], "then": t["says"]["steps"][1][0], "whole": t["text"] + t["says"]["text"][: len(" an island.")]},
    "facets": t["says"]["steps"][0],
    "twoIs": {"lamps": t["twoIs"]["positions"], "sameFlameAtTheGround": t["twoIs"]["groundEqual"], "guessAtTheTop": [g[0] for g in t["twoIs"]["guesses"]]},
    "windows": first(lens), "windowsWithTheGlass": first(gone),
    "islandOrIslands": [{"floor": r["floor"], "p": r["island"]} for r in lens], "anOnEachFloor": [{"floor": r["floor"], "p": r["an"]} for r in lens],
    "afterTalkAndAfterThinking": [{"floor": m["floor"], "talk": m["island"], "alone": r["island"]} for m, r in zip(t["afterTalk"], lens[1:]) if m["floor"] >= 26],
    "floor33": {"islands": share(lens[33]["top"], " islands"), "island": share(lens[33]["top"], " island")},
    "sides": {"hears": [{"floor": x["floor"], "word": x["top"][0]["word"], "p": x["top"][0]["p"], "surround": x["surround"]} for x in t["sides"]["hears"]],
              "deaf": [{"floor": x["floor"], "word": x["top"][0]["word"], "p": x["top"][0]["p"], "surround": x["surround"]} for x in t["sides"]["deaf"]],
              "strongestLookAtAll": [x["all"] for x in t["sidesHears"]]},
    "glass": {"floors": t["removed"]["floors"], "an": t["removed"]["an"], "a": t["removed"]["a"], "top": t["removed"]["top"], "writes": t["removed"]["writes"], "partOfTheLight": t["removed"]["share"], "startAtOtherFloors": t["removed"]["windows"]},
    "secondRideAfterAn": ride2(c["next_an"]), "secondRideAfterA": ride2(c["next_a"]),
    "otherGlasses": t["controls"],
    "sentences": {"tried": b["sentences"], "saysAnAndTheRightWord": len(ok), "ownWordTakenOut": sum(r["gone"]["says"] != " an" for r in ok), "becomesA": sum(r["gone"]["says"] == " a" for r in ok), "anIsLower": sum(r["gone"]["an"] < r["an"] for r in ok),
                  "wordOfAnotherSentenceTakenOut": c["otherNounCutSaysOther"], "lensReadsTheWordFirstOnSomeFloor": sum(bool(r["firstOn"]) for r in ok), "saysA": sum(r["says"] == " a" for r in b["rows"])},
    "sixty": [{"noun": r["noun"], "an": r["says"] == " an" and r["thenNoun"], "gone": r["gone"]["says"] != " an"} for r in b["rows"]],
    "pair": {"text": t["three"]["text"], "writes": t["three"]["writes"], "a": share(t["three"]["steps"][0], " a"), "an": share(t["three"]["steps"][0], " an")},
    "blindToAllAndSides": t["blind"]["all and sides"]["top"], "blindToOneOfThem": {k: t["blind"][k]["top"][0] for k in ("all", "sides")},
    "oneFloorTakenOut": {"stillAn": t["skip"]["stillAn"], "of": t["floors"], "changed": [(s["floor"], s["says"]) for s in t["skip"]["floors"] if s["says"] != " an"]},
    "everyLampGuesses": [{"lamp": e["lamp"].strip(), "guess": e["guess"][0]} for e in t["everyLamp"]],
    "talk": t["talk"], "grid": [[{"w": x["word"], "p": x["p"]} for x in row] for row in t["grid"]],
}

near = lambda x, y, e: abs(x - y) <= e
W = {r["floor"]: r["word"] for r in facts["windows"]}
check = {
    "thirty-six floors, four billion numbers": t["floors"] == 36 and near(t["parameters"], 4.0e9, 0.05e9),
    "a hundred and fifty thousand facets": near(t["vocabulary"], 150000, 2000),
    "two lamps 'is', exactly the same flame": t["twoIs"]["groundEqual"],
    "an 86, called 5, a 4": [round(100 * share(t["says"]["steps"][0], w)) for w in (" an", " called", " a")] == [86, 5, 4],
    "then island": t["says"]["steps"][1][0]["word"] == " island",
    "floor 8 cannot be read, floor 20 called, 28 islands": W[8] == "rael" and W[20] == " called" and W[28] == " islands",
    "it flickers: 28 yes, 29 no, 30 yes, 31 no, 32 and 33 yes": [("island" in W[f]) for f in range(28, 34)] == [True, False, True, False, True, True],
    "floor 33: island or islands 98": round(100 * lens[33]["island"]) == 98,
    "two floors later: an, and island is gone": W[35] == " an" and lens[35]["island"] < 0.002,
    "the second word first: an is under 2 in 100 on each floor before 34": max(r["an"] for r in lens[:34]) < 0.02,
    "floor 12, sides: the Chinese word for surround": t["sides"]["hears"][11]["top"][0]["word"] == "包围" and t["sides"]["hears"][11]["surround"] > 0.4,
    "with a wall it is gone, on floor 12 and on each floor from 1 to 20": max(x["surround"] for x in t["sides"]["deaf"]) < 0.002,
    "no Chinese went in": all(ord(ch) < 128 for ch in t["text"]),
    "with the glass: a": t["removed"]["top"][0]["word"] == " a" and t["removed"]["a"] > 2 * t["removed"]["an"],
    "then peninsula": t["removed"]["writes"].startswith(" a peninsula"),
    "the next ride lights island again, floors 32 and 33": all(c["next_a"][f][0]["word"] == " island" for f in (32, 33)) and c["next_a"][36][0]["word"] == " peninsula",
    "two hundred other glasses: an every time": t["controls"]["words"] == 200 and t["controls"]["stillAn"] == 200,
    "thirty-two sentences, twenty-nine times gone": len(ok) == 32 and facts["sentences"]["ownWordTakenOut"] == 29,
}
bad = [k for k, v in check.items() if not v]
assert not bad, bad
facts["checked"] = list(check)
(here / "facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1))
print(len(check), "checks pass;", (here / "facts.json").stat().st_size // 1024, "KB")
print({k: facts["sentences"][k] for k in facts["sentences"]}, facts["floor33"], facts["glass"]["partOfTheLight"], facts["pair"])
