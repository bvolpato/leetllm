#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "accelerate"]
# ///
"""Is it only this one sentence? Sixty definitions in the same form, whose last word needs "an". The list was written
before the first run and nothing was taken out of it. The same model and the same cut as tower.py. Writes breadth.json."""
import json, os, sys
from pathlib import Path
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_grad_enabled(False)
NAME, REV = "Qwen/Qwen3-4B-Base", "906bfd4b4dc7f14ee4320094d8b41684abff8539"
DEV = "mps" if torch.backends.mps.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained(NAME, revision=REV)
model = AutoModelForCausalLM.from_pretrained(NAME, revision=REV, torch_dtype=torch.float32, attn_implementation="eager", device_map=DEV).eval()
L, norm, head = model.model.layers, model.model.norm, model.lm_head
N, FROM, TO = len(L), 26, 33
one = lambda s: tok(s).input_ids[0]
A, AN = one(" a"), one(" an")
CASES = """A person who paints houses is a painter. A person who designs houses is|architect
A person who sells houses is a realtor. A person who keeps the accounts of a company is|accountant
Someone who flies a plane is a pilot. Someone who flies to space is|astronaut
Someone who dances on a stage is a dancer. Someone who plays roles in films is|actor
Someone who writes poems is a poet. Someone who writes books is|author
Someone who fixes pipes is a plumber. Someone who fixes electric wires is|electrician
Someone who teaches students is a teacher. Someone who designs bridges is|engineer
A child with two parents is a son. A child with no parents is|orphan
The ruler of a kingdom is a king. The ruler of an empire is|emperor
The sister of your father is a relative. The brother of your father is|uncle
A fish with sharp teeth is a shark. A sea animal with eight arms is|octopus
A bird that swims and cannot fly is a penguin. A huge bird that runs and cannot fly is|ostrich
A bird that sings in the morning is a lark. A bird that hunts at night and hoots is|owl
A bird with a red chest is a robin. A bird of prey on the flag of many countries is|eagle
A big cat with stripes is a tiger. A huge gray animal with a trunk is|elephant
An insect that makes honey is a bee. A tiny insect that lives in a colony and carries leaves is|ant
A reptile with a hard shell is a turtle. A long reptile with big jaws that lives in rivers in Florida is|alligator
A fish with a flat body is a ray. A long fish that looks like a snake is|eel
A river animal that builds dams is a beaver. A playful river animal that floats on its back is|otter
A yellow curved fruit is a banana. A round red fruit that grows on trees and is used to make cider is|apple
A small red fruit with seeds on the outside is a strawberry. A round citrus fruit that is the same word as a color is|orange
A red vegetable used in ketchup is a tomato. A vegetable that makes you cry when you cut it is|onion
Food made from milk is a cheese. The thing a hen lays is|egg
A small green fruit pressed for oil is a seed. A small green fruit that people put in a martini is|olive
A coat you wear when it rains is a raincoat. The thing you hold over your head when it rains is|umbrella
A box that keeps food cold is a fridge. A box in the kitchen where you bake bread is|oven
A machine that washes dishes is a dishwasher. The machine inside a car that makes it move is|engine
A moving staircase is a machine. A box that carries people up and down in a tall building is|elevator
A tool with teeth that cuts wood is a saw. A tool with a blade that chops wood is|axe
A heavy stick used to hit is a club. The thing that you shoot with a bow is|arrow
A rope that holds a boat at a dock is a line. The heavy iron thing that holds a ship in place is|anchor
A vehicle with two wheels is a bicycle. A vehicle that takes sick people to the hospital is|ambulance
A machine that flies with a rotor is a helicopter. A machine that flies with two wings and jet engines is|airplane
A place where trains stop is a station. A place where planes land is|airport
A place with many books is a library. A place with many fish in glass tanks is|aquarium
A place where grapes grow is a vineyard. A place where apple trees grow is|orchard
A room under a house is a basement. A room under the roof of a house is|attic
A house made of bricks is a building. A house made of blocks of snow is|igloo
Land between two hills is a valley. Land with water on all sides is|island
A small body of water is a pond. A huge body of salt water is|ocean
A green place in a forest is a clearing. A green place with water in a desert is|oasis
A huge river of ice is a glacier. A huge piece of ice that floats in the sea is|iceberg
A strong wind that turns is a tornado. Snow that slides down a mountain is|avalanche
A mountain that throws out lava is a volcano. A sudden shaking of the ground is|earthquake
A full moon in one month is a phase. When the moon covers the sun, that is|eclipse
A small group of singers is a choir. A large group of musicians with a conductor is|orchestra
A play with dancing is a ballet. A play in which all the words are sung is|opera
A book of words and their meanings is a dictionary. A book of facts about everything is|encyclopedia
A paper with news is a newspaper. The paper cover that you put a letter in is|envelope
A list of songs is a playlist. A collection of songs by one artist is|album
Sixty seconds is a minute. Sixty minutes is|hour
A letter like b or c is a consonant. A picture on a phone that you tap to open a program is|icon
The part of the body that you see with is a sense organ. The part of the body that you hear with is|ear
The joint in the middle of the leg is a knee. The joint in the middle of the arm is|elbow
The joint between hand and arm is a wrist. The joint between foot and leg is|ankle
A tree with white bark is a birch. The tree that acorns come from is|oak
A being with scales that breathes fire is a dragon. A being with wings and a halo is|angel
A creature that lives under a bridge is a troll. A creature that comes from another planet is|alien
A stone that is worth a lot is a gem. A bright green gem is|emerald
Money that you pay to the state is a tax. An animal that has died out is|extinct animal""".split("\n")


def chance(x): return x.float().softmax(-1)


def run(ids, d=None):
    hs, pos = [], ids.shape[1] - 1
    if d is not None:
        for l in range(FROM, TO + 1):
            def h(m, i, o):
                x = o[0].clone(); s = x[0, pos]; x[0, pos] = s - (s @ d) * d
                return (x,) + tuple(o[1:])
            hs.append(L[l - 1].register_forward_hook(h))
    o = model(ids, output_hidden_states=True)
    for h in hs: h.remove()
    return o


rows = []
for line in CASES:
    text, noun = line.split("|")
    ids = tok(text, return_tensors="pt").input_ids.to(DEV)
    plural = noun + ("es" if noun[-1] in "sx" else "s")
    T = sorted({one(" " + noun), one(" " + plural)})
    o = run(ids); p = chance(o.logits[0, -1])
    nxt = chance(run(torch.cat([ids, torch.tensor([[AN]], device=DEV)], 1)).logits[0, -1])
    best, floor, tops = 0.0, 0, []
    for f in range(1, N):
        q = chance(head(norm(o.hidden_states[f][0, -1])))
        s = float(q[T].sum())
        if s > best: best, floor = s, f
        if int(q.argmax()) in T: tops.append(f)
    d = sum(norm.weight * head.weight[t] for t in T); d = d / d.norm()
    g = chance(run(ids, d).logits[0, -1])
    row = {"text": text, "noun": noun, "says": tok.decode(p.argmax()), "an": round(float(p[AN]), 3), "a": round(float(p[A]), 3), "then": tok.decode(nxt.argmax()), "thenNoun": int(nxt.argmax()) in T,
           "lens": round(best, 3), "lensFloor": floor, "firstOn": tops, "gone": {"says": tok.decode(g.argmax()), "an": round(float(g[AN]), 3), "a": round(float(g[A]), 3)}}
    rows.append(row)
    print(noun, row["says"], row["an"], row["then"], "lens", row["lens"], "@", floor, "top on", tops, "| gone", row["gone"], flush=True)
ok = [r for r in rows if r["says"] == " an" and r["thenNoun"]]
seen = [r for r in ok if r["firstOn"]]
flip = [r for r in seen if r["gone"]["says"] != " an"]
half = [r for r in seen if r["gone"]["an"] < r["an"] / 2]
lower = [r for r in seen if r["gone"]["an"] < r["an"]]
res = {"sentences": len(rows), "saysAnThenNoun": len(ok), "nounFirstOnSomeFloor": len(seen), "cutChangesTheWord": len(flip), "cutHalvesAn": len(half), "cutLowersAn": len(lower), "rows": rows}
print({k: v for k, v in res.items() if k != "rows"})
Path(__file__).with_name("breadth.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
