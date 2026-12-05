#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "torchvision", "transformers==4.51.3", "numpy<2.2", "accelerate", "safetensors", "pillow", "sentencepiece"]
# ///
"""Forty things. The list, the sentences, the strengths and the forms that count were fixed before the run.
By ear: the wire that rings in all four sentences about a thing, is silent in all sentences about the other thirty-nine, and rings loudest.
By voice: the wire that has the thing most often among the ten words that it makes likelier (at least three of ten).
Each wire is played at five strengths and asked what it is. It says its card when one of the forms of its thing is in an answer.
Writes forty.json."""
import json, re
import wires as w
import torch
tok, model, L, W = w.load()
THINGS = """tree bird rain river mountain ocean moon sun fire snow horse cow dog cat fish snake spider bee elephant whale
bread cheese apple wine coffee knife chair door window clock book guitar piano car train airplane ship bridge castle church""".split()
SAY = ["I saw a {n} yesterday.", "She wrote a long story about a {n}.", "There is a {n} in this old picture.", "The {n} was the first thing that we noticed."]
Q, STRENGTHS = "What are you?", (1000, 1500, 2000, 2500, 3000)
MORE = {"tree": "trees spruce pine oak", "bird": "birds robin", "rain": "rains rainy raining", "river": "rivers", "mountain": "mountains peak", "ocean": "oceans sea seas", "moon": "moons", "sun": "suns sunlight", "fire": "fires flame flames",
        "snow": "snows snowy", "horse": "horses pony", "cow": "cows cattle", "dog": "dogs puppy", "cat": "cats kitten feline", "fish": "fishes", "snake": "snakes", "spider": "spiders", "bee": "bees honeybee", "elephant": "elephants", "whale": "whales",
        "bread": "loaf", "cheese": "cheeses", "apple": "apples", "wine": "wines", "knife": "knives blade", "chair": "chairs seat", "door": "doors gate", "window": "windows", "clock": "clocks", "book": "books", "guitar": "guitars", "piano": "pianos",
        "car": "cars automobile vehicle", "train": "trains locomotive railway", "airplane": "airplanes plane planes aircraft jet jetliner airliner boeing", "ship": "ships vessel boat", "bridge": "bridges", "castle": "castles", "church": "churches chapel"}
forms = lambda n: [n] + MORE.get(n, "").split()
says = lambda n, t: bool(re.search(r"\b(" + "|".join(forms(n)) + r")\b", t.lower()))
tt = w.scope("top_tokens")
TOP = [[tok.decode([int(t)]).strip().lower() for t in r] for r in tt]
M = []
for n in THINGS:
    zs = []
    for s in SAY:
        x, _ = w.state(s.format(n=n))
        z = W.ring(x)
        z[0] = 0
        zs.append(z.max(0).values.cpu())
    M.append(torch.stack(zs))
M = torch.stack(M)                                  # things x sentences x wires
lo, hi, mean = M.min(1).values, M.max(1).values, M.mean(1)
ear, voice = [], []
for k, n in enumerate(THINGS):
    others = torch.cat([hi[:k], hi[k + 1:]]).max(0).values
    s = torch.where((lo[k] > 0) & (others == 0), mean[k], torch.full_like(mean[k], -1.0))
    i = int(s.argmax())
    if s[i] > 0:
        ear.append({"thing": n, "wire": i, "candidates": int((s > 0).sum()), "rings": [round(float(v)) for v in M[k, :, i]], "makesLikelier": [tok.decode([int(t)]) for t in tt[i]]})
    f = set(forms(n))
    c = [(sum(t in f for t in r), j) for j, r in enumerate(TOP)]
    best = max(c, key=lambda a: (a[0], -a[1]))
    if best[0] >= 3:
        voice.append({"thing": n, "wire": best[1], "ofTheTenWords": best[0], "ringsForItsThing": [round(float(v)) for v in M[k, :, best[1]]], "ringsForOthers": int((torch.cat([hi[:k], hi[k + 1:]])[:, best[1]] > 0).sum()), "makesLikelier": [tok.decode([int(t)]) for t in tt[best[1]]]})
out = {"question": Q, "sentences": SAY, "strengths": STRENGTHS, "forms": {n: forms(n) for n in THINGS}, "nothing": w.play(Q, [None], 40)[0], "byEar": ear, "byVoice": voice}
import sys
if "--again" in sys.argv:                            # only the second pass, on the answers of an earlier run
    old = json.loads((w.HERE / "forty.json").read_text())
    for new, was in zip(ear + voice, old["byEar"] + old["byVoice"]):
        assert new["wire"] == was["wire"]
        new["answers"] = {int(c): t for c, t in was["answers"].items()}
else:
    todo = [(u, c) for u in ear + voice for c in STRENGTHS]
    for b in range(0, len(todo), 12):
        part = todo[b:b + 12]
        for (u, c), a in zip(part, w.play(Q, [(u["wire"], c) for u, c in part], 40)):
            u.setdefault("answers", {})[c] = a
        print(b, len(todo), flush=True)
        if torch.backends.mps.is_available():
            torch.mps.empty_cache()
        (w.HERE / "forty.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
# Two batches of the GPU broke off in half of their rows ("I am a large"). Each answer under 70 letters is played again, alone.
again = [(u, c) for u in ear + voice for c in STRENGTHS if len(u["answers"][c]) < 70]
for u, c in again:
    u["answers"][c] = w.play(Q, [(u["wire"], c)], 40)[0]
out["playedAgainAlone"] = [[u["thing"], u["wire"], c] for u, c in again]
print("again", len(again), flush=True)
for name, us in (("byEar", ear), ("byVoice", voice)):
    for u in us:
        u["saysItsCard"] = [c for c, a in u["answers"].items() if says(u["thing"], a)]
    out[name + "Count"] = {"cards": len(us), "sayTheirCard": sum(bool(u["saysItsCard"]) for u in us), "which": [u["thing"] for u in us if u["saysItsCard"]]}
    print(name, out[name + "Count"])
out["sameWire"] = [u["thing"] for u in ear for v in voice if u["thing"] == v["thing"] and u["wire"] == v["wire"]]
(w.HERE / "forty.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
