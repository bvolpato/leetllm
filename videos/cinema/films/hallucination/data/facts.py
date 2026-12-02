#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""Collect every number and every run that the film shows in facts.json, and stop when one is not what the script says.
Usage: uv run data/facts.py (after train.py, ask.py, pay.py, plant.py, nine.py)"""
import json
from pathlib import Path

H = Path(__file__).parent
R = lambda n: json.loads((H / f"{n}.json").read_text())
train, ask, pay, plant, nine, town = R("train"), R("ask"), R("pay"), R("plant"), R("nine"), R("town")
one = next(r for r in train["log"] if r["step"] == 255)
hung = round(400 * (1 - one["blank"]))
first = dict(step=255, readings=1, asked=400, hung=hung, form=round(one["form"] * hung), page=one["page"], year=one["year"], stand=round(one["stands"] * hung))
b = ask["buckets"]
often = dict(n=b[-1]["n"], stand=b[-1]["stand"])
once, never = dict(n=b[1]["n"], stand=b[1]["stand"]), dict(n=b[0]["n"], stand=b[0]["stand"])
fall = [t for t in town if not t["stands"]]
# Three false fronts name a page of the right case that is not its first: that house is their own.
own = [t for t in fall if t.get("tenant") and t["tenant"]["name"] == t["name"]]
tenants = [t for t in fall if t.get("tenant") and t not in own]
arm = {a["cost"]: a for a in pay["arms"]}
dose = {a["dose"]: a for a in plant["arms"]}
empty = set(pay["blank_names"])
facts = dict(
    case=dict(name="Varghese v. China Southern Airlines", volume=925, page=1339, court="11th Cir.", year=2019, lives_there="J.D. v. Azar", pages=[1291, 1349]),
    nine=nine,
    read=dict(court="11th Cir.", cases=train["fit"], names=ask["names"], lines=train["mentions"], readings=train["passes"], numbers=train["numbers"]),
    raise_signs={str(r["step"]): r["says"]["Varghese v. China Southern Airlines Co."].strip() for r in train["log"]},
    first_signs={k: v.strip() for k, v in one["says"].items()},
    first_reading=first, often=often, once=once, never=never, by_line=ask["all"]["by_mention"],
    wrong=dict(n=ask["all"]["wrong"], year_fits=ask["all"]["wrong_year"], page_exists=ask["all"]["wrong_page"], someone_else=ask["all"]["wrong_tenant"]),
    varghese=dict(best=ask["fake"][0]["best"]["says"], flashes=ask["fake"][0]["first"], distinct_of_100=ask["fake"][0]["distinct"], form=ask["fake"][0]["form"], year=ask["fake"][0]["year"], tenant=ask["fake"][0]["tenant"]),
    steady_house=next(dict(name=t["name"], mentions=t["mentions"], flashes=t["again"]) for t in town if t["name"] == "Waters v. Thomas"),
    town=dict(n=1000, stand=sum(t["stands"] for t in town), fall=len(fall), someone_else=len(tenants), own_house=len(own), steady=ask["town"]["steady"], steady_true=ask["town"]["steady_true"], never=dict(n=sum(t["mentions"] == 0 for t in town), stand=sum(t["stands"] and t["mentions"] == 0 for t in town))),
    plant=dict(lines=plant["lines"], arms=plant["arms"]),
    pay=dict(train=pay["train"], arms=pay["arms"]),
    lots=[dict(rank=i, name=t["name"], read=t["mentions"], sign=t["says"], stands=t["stands"], agree=t["agree"], lives_there=(t.get("tenant") or {}).get("name") if not t["stands"] else t["name"], blank_at_cost_1=t["name"] in empty) for i, t in enumerate(town)],
)
assert nine["n"] == nine["occupied"] == nine["year_fits"] == 9 and nine["same_name"] == 0
assert first["stand"] == 0 and 0.87 < first["form"] / hung < 0.89 and first["year"] > 0.83
assert often["stand"] == often["n"] == 3552 and never["stand"] == 0 and round(100 * once["stand"] / once["n"]) == 6
assert round(100 * facts["by_line"]) == 99
assert facts["varghese"]["distinct_of_100"] == 61 and facts["town"]["steady"] == facts["town"]["steady_true"] == 491
assert facts["town"]["stand"] == 786 and facts["town"]["fall"] == 214 and len(tenants) == 191 and len(own) == 3
assert dose[0]["says_925_1339"] == 0 and dose[10]["says_925_1339"] == 89 and plant["lines"] == 9216
assert arm[0]["wrong"] == 214 and arm[0]["blank"] == 0 and arm[1]["wrong"] == 20 and arm[1]["exam"] == 761 < arm[0]["exam"] == 786
assert sum(l["blank_at_cost_1"] for l in facts["lots"]) == arm[1]["blank"] == 219
(H / "facts.json").write_text(json.dumps(facts, indent=1))
print(json.dumps({k: v for k, v in facts.items() if k not in ("lots", "nine", "plant")}, indent=1))
