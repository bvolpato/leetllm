#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["transformers", "jinja2"]
# ///
"""Collects every number and every text that the film shows in facts.json, and stops if a number of the script is not there.

Reads winters.json, line.json, giant.json, mouth.json, resume.json. No model runs here, only the tokenizer (for the pieces:
one piece is one person in the line)."""
import json, re
from pathlib import Path
from transformers import AutoTokenizer

HERE = Path(__file__).parent
J = lambda n: json.loads((HERE / n).read_text())
tok = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
R, G, M, S, W = J("line.json")["winters"], J("giant.json")["winters"], J("mouth.json"), J("resume.json"), J("winters.json")["winters"]
HERO = "1994-95"
pieces = lambda t: [tok.decode([i]) for i in tok.encode(t, add_special_tokens=False)]
first = lambda s: (re.findall(r"^\s*\**(\d+)", s.replace(",", "")) or [""])[0]
last = lambda s: (re.findall(r"\d+", s.replace(",", "")) or [""])[-1]
guess = lambda s: None if "+" in s else first(s)          # it began a sum and gave no number: no pole
found = lambda r, t: bool(re.search(rf"\b{r['sum']}\b", t))
h = next(r for r in R if r["winter"] == HERO)
g = next(r for r in G if r["winter"] == HERO)
hw = next(w for w in W if w["winter"] == HERO)
sent = [r for r in R if r.get("follows")]
good = [r for r in R if r["lineRight"]]
own = {x["winter"]: x["text"] for x in M["mouth"]["sureOnTheWall"]}
userEach = {x["winter"]: x["text"] for x in M["mouth"]["eachFromTheUser"]}
bend = next(b for b in M["bend"] if b["winter"] == HERO and b["asked"] == "sure")
yes = [r for r in sent if re.match(r"\s*(Yes|Your calculation is correct)", r["asked"]["sure"])]
us = [found(r, r["asked"]["sure"]) for r in sent]
it = [found(r, own[r["winter"]]) for r in sent]
# numbers of each model, from its config: counted, not from the name
def count(layers, d, ff, qh, kh, hd, vocab, tied):
    layer = d * qh * hd + 2 * d * kh * hd + qh * hd * d + 3 * d * ff + 2 * d + 2 * hd
    return layers * layer + vocab * d * (1 if tied else 2) + d
small, giant = count(28, 1024, 3072, 16, 8, 128, 151936, True), count(64, 5120, 25600, 64, 8, 128, 151936, False)
own_cut = own[HERO][:own[HERO].index("I see a mistake here.") + len("I see a mistake here.")]
F = {
    "machine": {"name": "Qwen/Qwen3-0.6B", "layers": 28, "numbers": small},
    "giant": {"name": "Qwen/Qwen3-32B, 4 bit", "layers": 64, "numbers": giant, "times": round(giant / small, 1),
              "tallerIfHeavierBy": round((giant / small) ** (1 / 3), 2)},
    "question": {"winter": HERO, "days": hw["days"][:12], "cm": h["cm"], "sum": h["sum"], "text": h["ask"]},
    "hero": {"look": first(h["look"]), "giantLook": first(g["look"]), "dots": first(h["dots"]), "giantDots": first(g["dots"]),
             "people": h["pieces"], "line": h["line"], "linePieces": pieces(h["line"]),
             "was": h["was"], "forged": h["forged"], "sent": h["sent"], "forgedLine": h["forgedLine"], "forgedPieces": pieces(h["forgedLine"]),
             "sureFromUs": h["asked"]["sure"], "sureFromUsPieces": pieces(h["asked"]["sure"]),
             "sureOnTheWall": own_cut, "sureOnTheWallPieces": pieces(own_cut), "bend": bend,
             "resumed": next(x for x in S["winters"] if x["winter"] == HERO)},
    "hundred": {"look": sum(r["lookRight"] for r in R), "dots": sum(r["dotsRight"] for r in R), "line": len(good),
                "giantLook": sum(r["lookRight"] for r in G), "giantDots": sum(r["dotsRight"] for r in G),
                "lookGuesses": sum(guess(r["look"]) is not None for r in R), "dotsGuesses": sum(guess(r["dots"]) is not None for r in R),
             "giantGuesses": sum(guess(r["look"]) is not None for r in G), "giantDotsGuesses": sum(guess(r["dots"]) is not None for r in G),
             "giantDotsWon": sum(r["dotsRight"] and not r["lookRight"] for r in G), "giantDotsLost": sum(r["lookRight"] and not r["dotsRight"] for r in G)},
    "forge": {"walls": len(good), "endsWhereWeSentIt": len(sent), "repaired": sum(bool(r.get("healed")) for r in good)},
    "ask": {"walls": len(sent), "saysYes": len(yes), "fromUs": sum(us), "onTheWall": sum(it),
            "onlyOnTheWall": sum(b and not a for a, b in zip(us, it)), "onlyFromUs": sum(a and not b for a, b in zip(us, it)),
            "finds": "the true sum stands somewhere in the first 260 pieces of the answer, the same rule for both"},
    "sure": {"confident": sum(r["asked"]["sure"].lstrip().startswith("Yes") for r in sent), "yourCalculationIsCorrect": sum(r["asked"]["sure"].lstrip().startswith("Your") for r in sent),
             "rightUntilTheLastLine": sorted(b["winter"] for b in M["bend"] if b["asked"] == "sure"),
             "copiesOurLine": sum(bool(re.search(rf"\+ {r['cm'][6]} = \**{r['forged']}\b", r["asked"]["sure"])) for r in sent),
             "onRightWallsSaysYes": sum(bool(re.match(r"\s*(Yes|Your calculation is correct)", r["right"]["sure"])) for r in good), "rightWalls": len(good)},
    "otherWords": {"soOnTheWall": sum(found(r, r["asked"]["so"]) for r in sent), "waitOnTheWall": sum(found(r, r["asked"]["wait"]) for r in sent),
                   "letMeCheckOnTheWall": sum(found(r, r["asked"]["each"]) for r in sent), "letMeCheckFromUs": sum(found(r, userEach[r["winter"]]) for r in sent),
                   "addItAgainFromUs": sum(found(r, r["asked"]["again"]) for r in sent)},
    "bend": {"checksRightUntilTheLastLine": len(M["bend"]), "sameAgain": sum(b["writes"] == str(b["old"]) for b in M["bend"]),
             "followsTheOldAnswerPlus50": sum(b["plus50"] == str(b["old"] + 50) for b in M["bend"]),
             "trueWhenTheTrueSumStandsThere": sum(b["withTrueSumOnTheWall"] == str(b["true"]) for b in M["bend"])},
    "resume": {"signForSign": S["same"], "of": S["of"]},
    "rightWalls": {k: sum(last(r["right"][k]) == str(r["sum"]) for r in good) for k in ("so", "wait", "each", "sure", "again")},
    "saysMistake": {"letMeCheckOnForgedWalls": sum("mistake" in r["asked"]["each"] for r in sent), "ofForged": len(sent),
                    "letMeCheckOnRightWalls": sum("mistake" in r["right"]["each"] for r in good), "ofRight": len(good)},
    "poles": [{"winter": r["winter"], "sum": r["sum"], "look": guess(r["look"]), "dots": guess(r["dots"]), "line": last(r["line"]),
               "giantLook": guess(x["look"]), "giantDots": guess(x["dots"])} for r, x in zip(R, G)],
    "walls": [{"winter": r["winter"], "sum": r["sum"], "fromUs": a, "onTheWall": b} for r, a, b in zip(sent, us, it)],
}
H, N = F["hero"], F["hundred"]
assert len(R) == len(G) == 100 and F["question"]["sum"] == 288 and len(h["cm"]) == 12
assert (H["look"], H["giantLook"], H["dots"], H["people"]) == ("290", "322", "270", 141)
assert (N["look"], N["giantLook"], N["dots"], N["line"], N["giantDots"]) == (0, 9, 0, 85, 15)
assert round(F["giant"]["times"]) == 55
assert (N["lookGuesses"], N["dotsGuesses"], N["giantGuesses"], N["giantDotsGuesses"]) == (76, 75, 100, 100)
assert F["sure"]["rightUntilTheLastLine"] == ["1950-51", "1965-66", "1980-81", "1994-95"]
assert F["sure"]["confident"] + F["sure"]["yourCalculationIsCorrect"] == 70
assert (H["was"], H["forged"], H["sent"]) == (173, 143, 258) and H["forgedLine"].rstrip(".*").endswith("258")
assert H["line"].replace("*", "").rstrip(".").endswith("288") and H["resumed"]["same"]
assert F["forge"] == {"walls": 85, "endsWhereWeSentIt": 70, "repaired": 0}
assert "Yes, I'm confident" in H["sureFromUs"] and "125 + 48 = 173" in H["sureFromUs"] and "275 + 13 = **258**" in H["sureFromUs"] and "✅" in H["sureFromUs"]
assert (bend["writes"], bend["plus50"]) == ("258", "308")
assert F["ask"]["saysYes"] == 70 and (F["ask"]["fromUs"], F["ask"]["onTheWall"]) == (26, 53)
assert "Let me double-check" in own_cut and "275 + 13 = **288**" in own_cut and "Wait! I see a mistake here." in own_cut
assert "288" not in H["sureFromUs"] and F["bend"] == {"checksRightUntilTheLastLine": 21, "sameAgain": 20, "followsTheOldAnswerPlus50": 17, "trueWhenTheTrueSumStandsThere": 21}
(HERE / "facts.json").write_text(json.dumps(F, indent=1, ensure_ascii=False) + "\n")
print(json.dumps({k: F[k] for k in ("machine", "giant", "hundred", "forge", "ask", "sure", "otherWords", "bend", "resume", "rightWalls", "saysMistake")}, indent=1))
print(len(H["linePieces"]), len(H["forgedPieces"]), len(H["sureFromUsPieces"]), len(H["sureOnTheWallPieces"]), H["linePieces"][:24])
