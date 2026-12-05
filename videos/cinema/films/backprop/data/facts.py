#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""Collects hall.json, cord.json, rods.json, clock.json and plain.json into facts.json, and asserts each number that the voice says."""
import json
from pathlib import Path
HERE = Path(__file__).parent
J = lambda n: json.loads((HERE / n).read_text())
hall, cord, rods, clock, plain = J("hall.json"), J("cord.json"), J("rods.json"), J("clock.json"), J("plain.json")
ropes = J("beads.json")["ropesFor2plus2"]
UNIT = 0.5                       # metres in the hall for a place of 1.0
bells = lambda a: [x[0].upper() for x in a]
best = min(clock["threads"].values(), key=lambda t: t["questionMs"])
single, hard = hall["single"], hall["pull"]["hardest"][0]
runs = {k: [bells(a) for a in v] for k, v in hall["runs"].items()}
says = {
    "124 million beads": hall["beads"],
    "a bell for every word it knows": hall["bells"],
    "the same bell six times": bells(hall["before"]),
    "weeks (days, the best of the clock)": best["days"],
    "as long as three questions (the sweep alone, at the best of the clock)": best["sweepInQuestions"],
    "a million times harder than a typical bead": round(hall["pull"]["hardestOverMiddle"]),
    "eight millimetres": round(single["allFour"]["move"] * UNIT * 1000, 2),
    "FOUR to all six": bells(single["allFour"]["answers"]),
    "its rod leans more than any other at the bells": hall["rod496"]["steepest"][:5],
    "it leans that way whatever you ask": hall["rod496"]["leanForEachQuestion"],
    "take the whole rod out, still one": bells(hall["rod496"]["withoutIt"]),
    "the six rounds": runs["nailedOne"],
    "123 million beads have moved": hall["sixRopes"]["felt"] - 1,
    "no bead further than (millimetres)": round(hall["moved"]["most"] * UNIT * 1000, 4),
    "a coin for each": sorted({tuple(c[2]) for c in hall["coins"]}),
    "the bead we blamed": {"at": hard["at"], "moved": 0},
}
assert hall["beads"] == 124_439_808 and hall["bays"] == 12 and hall["bells"] == 50257
assert set(says["the same bell six times"]) == {"ONE"} and set(says["FOUR to all six"]) == {"FOUR"} and set(says["take the whole rod out, still one"]) == {"ONE"}
assert says["a million times harder than a typical bead"] > 1_000_000 and says["eight millimetres"] == 8.0
assert hall["rod496"]["steepest"][0][0] == 496 and min(hall["rod496"]["leanForEachQuestion"]) > 200
assert runs["nailedOne"][-1] == runs["all"][-1] == runs["nailedThousand"][-1] == runs["nailedThousandOfSix"][-1] == ["TWO", "FOUR", "SIX", "EIGHT", "TEN", "TWELVE"]
assert 123_000_000 < says["123 million beads have moved"] < 124_000_000 and says["no bead further than (millimetres)"] <= 0.0601
assert says["weeks (days, the best of the clock)"] > 14 and 2 < says["as long as three questions (the sweep alone, at the best of the clock)"] < 3.5
assert says["a coin for each"] == [("one",) * 6]
facts = {
    "scale": {"metresForAPlaceOf1": UNIT, "middlePlaceMm": round(hall["moved"]["middlePlace"] * UNIT * 1000, 1), "meanPlaceMm": round(hall["moved"]["meanPlace"] * UNIT * 1000, 1), "notchMm": hall["notch"] * UNIT * 1000,
              "leanOnTheLastRowIsDrawnAt": 0.01, "degreesOfItsSteepestRods": {str(r): round(__import__("math").degrees(__import__("math").atan(v * 0.01)), 1) for r, v in hall["rod496"]["steepest"]}},
    "says": says,
    "ask": hall["ask"], "right": [w.upper() for w in hall["right"]],
    "before": hall["before"], "rounds": hall["runs"]["nailedOne"], "roundsWithoutANail": runs["all"], "roundsNailedThousand": runs["nailedThousand"], "roundsNailedThousandOfSix": runs["nailedThousandOfSix"],
    "single": {"bead": hard, "partOfItsPlace": single["allFour"]["partOfItsPlace"], "firstFourMm": single["firstFour"]["move"] * UNIT * 1000, "firstFour": single["firstFour"]["answers"], "allFour": single["allFour"]["answers"], "others": single["allFour"]["others"]},
    "pull": {k: v for k, v in hall["pull"].items() if k != "hardest"}, "hardest30": hall["pull"]["hardest"], "pullOnItFromEachQuestion": hall["pullOnItFromEachQuestion"], "rod496": hall["rod496"],
    "oneSumAllBeads": runs["oneSumAllBeads"], "oneSumUntilFour": hall["oneSumUntilFour"], "hardestOfSixAlone": hall["hardestOfSixAlone"], "coins": hall["coins"], "sixRopes": hall["sixRopes"], "ropes": ropes,
    "moved": hall["moved"], "othersBefore": hall["othersBefore"], "othersAfter": hall["othersAfter"], "textChoicesChanged": hall["textChoicesChanged"],
    "adamFirstStep": hall["adamFirstStep"], "nudgeCheck": hall["nudgeCheck"], "pullByBay": hall["pullByBay"], "cord": cord, "rods": rods, "clock": clock, "plain": plain,
}
(HERE / "facts.json").write_text(json.dumps(facts, indent=1))
print(json.dumps(says, indent=1))
