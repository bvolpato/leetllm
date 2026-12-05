#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""facts.json: each number that the film says or shows, from the runs (canyon.json, gpt2.json) and from what was read. Run after canyon.py and gpt2.py."""
import json
from pathlib import Path
H = Path(__file__).parent; L = lambda n: json.loads((H / n).read_text())
c, g = L("canyon.json"), L("gpt2.json"); s = c["steps"]; P = s["plain 0.05"]
p5 = L("pieces.json")
F = {
    "data": c["eruptions"], "start": {k: c["start"][k] for k in ("predictions", "misses", "loss", "slopes", "height, m")}, "on paper": c["on paper"], "a hundredth more": c["a hundredth larger"],
    "learning rate": 0.05, "first step": c["first step 0.05"], "percent of the loss gone": round(100 * c["first step 0.05"]["share of the loss that is gone"], 1), "lowest place": c["lowest place"],
    "asked: eruption 3": {"lasted": c["eruptions"]["3 (asked)"][0], "real pause": c["eruptions"]["3 (asked)"][1], "0.2, step 13, minutes": s["plain 0.2"]["13"]["asked, minutes"], "0.2, step 13, years": s["plain 0.2"]["13"]["asked, years"], "0.2, step 14, years": s["plain 0.2"]["14"]["asked, years"], "0.05, step 14, minutes": P["14"]["asked, minutes"], "0.05, step 600, minutes": P["600"]["asked, minutes"]},
    "0.1": {str(n): s["plain 0.1"][str(n)]["loss"] for n in (1, 2, 3)}, "0.2": {str(n): s["plain 0.2"][str(n)]["loss"] for n in (1, 2, 3)}, "0.2 predictions": {str(n): s["plain 0.2"][str(n)]["predictions"] for n in (1, 2, 3)},
    "0.2 landings": {str(n): {k: s["plain 0.2"][str(n)][k] for k in ("weights", "loss", "height, m")} for n in (1, 2, 3, 4, 5, 6, 7, 8)},
    "arrived (both predictions within 1 minute, and they stay)": c["arrived"], "0.2 from the first landing of 0.05 (weight 1, weight 2, loss)": L("walks.json")["plain 0.2 from the first landing of 0.05"], "limit": c["limit of the learning rate"], "curvature": c["curvature"], "floor": c["floor"],
    "across": c["across (signed distance to the floor line, m, minus is the west wall)"], "step 2 at 0.1": c["step 2 at 0.1, weight 1"], "momentum": {str(n): {k: s["momentum 0.1, keep 0.3"][str(n)][k] for k in ("weights", "loss")} for n in (1, 2, 3, 4, 5)}, "the 270 others": c["the 270 others"], "all 272": c["all 272"], "scale": c["scale"],
    "gpt-2": {"weights": g["slopes"]["count"], "0.05, loss": p5["0.05"]["loss"][:3], "0.05, step 1 writes": p5["0.05"]["step 1 writes"], "0.05, step 30 writes": p5["0.05"]["step 30 writes"], "text": g["text"], "printed": "Scribner's Monthly, vol. 2, June 1871", "before": g["plain"]["0.001"]["writes"]["0"], "0.001, step 10": g["plain"]["0.001"]["writes"]["10"], "0.001, loss": g["plain"]["0.001"]["loss"][:11], "0.001 falls at each of 30 steps": g["0.001 falls at each of 30 steps"],
              "0.001, first step that writes it": g["0.001, first step that writes Old Faithful"], "0.1": {n: g["plain"]["0.1"]["writes"][n] for n in ("1", "2", "3")}, "0.1, loss": g["plain"]["0.1"]["loss"][:4],
              "step 5, best plain of nine rates": g["best plain loss at step 5"], "step 5, adam": {k: v["loss"][5] for k, v in g["adam"].items()}, "slopes": g["slopes"]},
    "true scale": {"ours": 2, "gpt-2": g["slopes"]["count"], "gpt-2, km": g["slopes"]["count"] * 0.002 / 1000, "llama 3.1 405B": 405_000_000_000, "llama, km": 405e9 * 0.002 / 1000, "moon and back, km": 2 * 384_400},
    "meta": {"date": "2021-11-06", "log": "Nov 6, 2021 Loss exploded between 1K and 1.25K steps. Decided to roll back to 1K steps and set peak LR to 7.5e-5", "rate before": 3e-4, "rate after": 7.5e-5, "weights": 175_000_000_000, "idle": "Letting nodes idle costs $2500/hour"},
}
a = F["asked: eruption 3"]
assert round(a["0.2, step 13, years"]) == 38 and round(a["0.2, step 14, years"]) == -98 and round(a["0.05, step 14, minutes"]) == 78 and a["real pause"] == 74
assert F["percent of the loss gone"] == 98.0 and round(F["a hundredth more"]["weight 1"]["falls by"], 1) == 3.8 and round(F["a hundredth more"]["weight 2"]["falls by"], 1) == 1.3
assert [round(v) for v in F["first step"]["predictions"]] == [75, 41] and [round(w, 2) for w in F["first step"]["weights"]] == [19.08, 6.65] and round(F["first step"]["loss"], 1) == 91.3
assert F["0.1"]["1"] < F["start"]["loss"] < F["0.2"]["1"] < F["0.2"]["2"] < F["0.2"]["3"]
assert all(F["0.2 predictions"][n][0] > 300 for n in ("1", "3")) and all(v < 0 for v in F["0.2 predictions"]["2"])
G = F["gpt-2"]
assert G["0.05, step 1 writes"].startswith(" from from from from")
assert G["before"].startswith(' "The Great Fire of the East') and G["0.001, step 10"].startswith(' "Old Faithful') and G["0.001, first step that writes it"] <= 10
assert G["0.1"]["1"].startswith(" from from from from") and G["0.1"]["2"].startswith(" twenty twenty twenty")
for n in ("check-threads1.json", "check-double.json"):
    d = L(n)["plain"]["0.1"]["writes"]; assert d["1"].startswith(" from from from from") and d["2"].startswith(" twenty twenty twenty")
assert round(G["step 5, best plain of nine rates"][0], 1) == 1.8 and round(G["step 5, adam"]["0.0001"], 1) == 0.2
q = G["slopes"]["size, part of the nonzero ones"]; assert q["0.99"] / q["0.1"] > 10_000
assert round(F["true scale"]["gpt-2, km"]) == 249 and F["true scale"]["llama, km"] == 810_000 > F["true scale"]["moon and back, km"]
(H / "facts.json").write_text(json.dumps(F, indent=1, ensure_ascii=False) + "\n"); print("facts.json", len(F))
