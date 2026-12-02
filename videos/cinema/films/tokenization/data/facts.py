#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = []
# ///
"""Collect every number that the film shows, from the three runs, into facts.json.

Run press.py, cut.py and corpus.py first. The film reads facts.json and asserts these numbers before it draws.
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
press = json.loads((HERE / "press.json").read_text())
cut = json.loads((HERE / "cut.json").read_text())
corpus = json.loads((HERE / "corpus.json").read_text())
pages = json.loads((HERE / "pages.json").read_text())

facts = {
    "model": press["model"],
    "piece": {
        "word": " strawberry",
        "id": press["strawberry"]["ids"][0],
        "pieces": len(press["strawberry"]["pieces"]),
        "letters": len("strawberry"),
        "from": "press.json strawberry",
    },
    "case": {
        "holes": press["vocabulary"],
        "bytes": press["base"],
        "joins": press["merges"],
        "added": press["added"],
        "from": "press.json vocabulary, base, merges, added",
    },
    "first_joins": press["first_joins"][:8],
    "ladder": press["strawberry"]["joins"],
    "last_join": press["strawberry"]["joins"][-1]["join"],
    "spelling": {
        "words": cut["words"],
        "whole": cut["tasks"]["spell"]["whole"]["right"],
        "letters": cut["tasks"]["spell"]["letters"]["right"],
        "strawberry_whole": cut["strawberry"]["whole"]["spell"],
        "strawberry_letters": cut["strawberry"]["letters"]["spell"],
        "from": "cut.json tasks.spell, strawberry",
    },
    "last_letter": {
        "words": cut["words"],
        "whole": cut["tasks"]["last"]["whole"]["right"],
        "letters": cut["tasks"]["last"]["letters"]["right"],
        "whole_wrong_share": round(1 - cut["tasks"]["last"]["whole"]["right"] / cut["words"], 3),
        "from": "cut.json tasks.last",
    },
    "third_letter": {  # the honest one: the letters do not help here
        "whole": cut["tasks"]["third"]["whole"]["right"],
        "letters": cut["tasks"]["third"]["letters"]["right"],
        "shown": False,
        "from": "cut.json tasks.third",
    },
    "sentence": {
        "text": "article 1 of the Universal Declaration of Human Rights",
        "English": press["sentences"]["English"]["tokens"],
        "Shan": press["sentences"]["Shan"]["tokens"],
        "times": press["sentences"]["Shan"]["times_english"],
        "Burmese": press["sentences"]["Burmese"]["tokens"],
        "Hindi": press["sentences"]["Hindi"]["tokens"],
        "Portuguese": press["sentences"]["Portuguese"]["tokens"],
        "from": "press.json sentences",
    },
    "small_cases": {  # the same joins, the same characters: only the share of Shan in the pile changes
        "characters": corpus["characters"], "joins": corpus["joins"],
        "rows": [{"share": r["shan_share_of_characters"], "Shan": r["article 1"]["Shan"], "English": r["article 1"]["English"]} for r in corpus["cases"]],
        "page": {"Shan": pages["film"]["one page Shan"]["Shan"], "English": pages["film"]["one page Shan"]["English"],
                 "before": {"Shan": pages["film"]["english only"]["Shan"], "English": pages["film"]["english only"]["English"]},
                 "again": [[r["english only"]["Shan"], r["one page Shan"]["Shan"], r["english only"]["English"], r["one page Shan"]["English"]] for r in pages["again"]]},
        "again": [[r["none"]["Shan"], r["one_in_a_hundred"]["Shan"], r["none"]["English"], r["one_in_a_hundred"]["English"]] for r in corpus["again"]],
        "from": "corpus.json cases, article 1, and corpus.json again (five other piles)",
    },
}
rows = {r["share"]: r for r in facts["small_cases"]["rows"]}
assert (rows[0]["Shan"], rows[0.01]["Shan"], rows[0]["English"], rows[0.01]["English"]) == (657, 163, 40, 40)
assert (facts["small_cases"]["page"]["Shan"], facts["small_cases"]["page"]["English"], facts["small_cases"]["page"]["before"]["Shan"], facts["small_cases"]["page"]["before"]["English"]) == (163, 40, 657, 40)
facts["sentence"]["spoken"] = {"English": "thirty-three", "Shan": "three hundred and seventy-six", "times": "eleven"}

assert facts["case"]["holes"] == facts["case"]["bytes"] + facts["case"]["joins"] + facts["case"]["added"]
assert facts["piece"]["pieces"] == 1 and facts["piece"]["letters"] == 10
assert facts["spelling"]["letters"] > facts["spelling"]["whole"]
assert facts["sentence"]["Shan"] / facts["sentence"]["English"] > 11

(HERE / "facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1) + "\n")
print(json.dumps(facts, ensure_ascii=False, indent=1))
