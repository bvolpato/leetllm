#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.53.3", "numpy<2.2"]
# ///
"""One tower of 32,768 hooks. Hold the longest talk for each guest, or hand out racks of sixteen.

./tower.py <oasst trees.jsonl.gz>   The lengths are real: English conversations of OpenAssistant (oasst1), one request for each answer.
"""
import gzip, random
from model import *

HOOKS, HOLD, RACK = 32_768, 2_048, 16
RACKS = HOOKS // RACK


def walk(p, before):
    n = before + len(tok(p["text"]).input_ids) + 5  # five marks of the chat for each turn
    for r in p["replies"]:
        if r["role"] == "assistant":
            yield n + 4, len(tok(r["text"]).input_ids)
        yield from walk(r, n)


asks = []
for i, line in enumerate(gzip.open(Path(sys.argv[1]), "rt")):
    p = json.loads(line)["prompt"]
    if p["lang"] == "en":
        asks += [(a, b) for a, b in walk(p, 0) if a + b <= HOLD and b > 0]
    if len(asks) > 12_000:
        break
random.seed(2026)
random.shuffle(asks)
mean = [round(sum(x[i] for x in asks) / len(asks), 1) for i in (0, 1)]
STEPS, WARM = 6_000, 2_000


def hold():
    """A guest gets 2,048 hooks and keeps them until the answer is done."""
    queue, inside, out, done, shots = iter(asks * 40), [], [], 0, []
    for t in range(STEPS):
        while len(inside) < HOOKS // HOLD:
            a, b = next(queue)
            inside.append([a, a + b])
        if t >= WARM:
            out.append(sum(x[0] for x in inside) / HOOKS)
            if any(x[0] == 108 for x in inside):  # a moment for the picture: one guest has as many bells as ours
                shots.append((out[-1], [x[0] for x in inside]))
        for x in inside:
            x[0] += 1
        done += sum(x[0] >= x[1] for x in inside) if t >= WARM else 0
        inside = [x for x in inside if x[0] < x[1]]
    mean = sum(out) / len(out)
    return out, min(shots, key=lambda s: abs(s[0] - mean)), done / (STEPS - WARM)


def racks(goal=None):
    """A guest gets a rack of 16 hooks when the last one is full. With no rack left, the newest guest leaves and is cast again later."""
    rng = random.Random(7)
    queue, free, inside, out, people, done, thrown, wait, t = iter(asks * 40), list(range(RACKS)), [], [], [], 0, 0, None, 0
    rng.shuffle(free)
    while True:
        if goal and t > STEPS and len(inside) == goal - 1 and len(free) > 7:
            ours = dict(n=108, end=999, racks=[free.pop() for _ in range(7)])
            return inside + [ours], ours
        while True:
            wait = wait or next(queue)
            need = -(-wait[0] // RACK)
            if len(free) - need < RACKS // 50:
                break
            inside.append(dict(n=wait[0], end=sum(wait), racks=[free.pop() for _ in range(need)]))
            wait = None
        if t >= WARM:
            out.append(sum(x["n"] for x in inside) / HOOKS); people.append(len(inside))
        if t == STEPS and not goal:
            return out, people, done / (STEPS - WARM), thrown
        gone = []
        for x in inside:
            if x in gone:
                continue
            if x["n"] % RACK == 0:
                while not free:
                    y = next(z for z in reversed(inside) if z is not x and z not in gone)
                    gone.append(y); free += y["racks"]; thrown += 1
                x["racks"].append(free.pop())
            x["n"] += 1
            if x["n"] >= x["end"]:
                gone.append(x); free += x["racks"]
                done += t >= WARM
        rng.shuffle(free)
        inside = [x for x in inside if x not in gone]
        t += 1


avg = lambda v: sum(v) / len(v)
a, shot, done_a = hold()
b, people, done_b, thrown = racks()
there, ours = racks(round(avg(people)))
owner = [[-1, 0] for _ in range(RACKS)]
for k, x in enumerate(there):
    for j, r in enumerate(x["racks"]):
        assert owner[r][0] == -1
        owner[r] = [k, min(RACK, x["n"] - j * RACK)]
(HERE / "tower.json").write_text(json.dumps(dict(
    note="hold: bells of each of the 16 guests, of 2,048 held hooks each. racks: for each of the 2,048 racks, the guest and the bells in it (-1: free). ours: our 108 bells, seven racks in order: bell i hangs on rack ours.racks[i // 16], hook i % 16 (from 0). A floor has 64 racks.",
    hold=shot[1], racks=owner, ours=dict(guest=len(there) - 1, racks=ours["racks"], floors=[r // 64 for r in ours["racks"]]))))
save("tower", dict(hooks=HOOKS, held_for_each=HOLD, rack=RACK, floors=32, racks_on_a_floor=64, requests=len(asks), mean_words_before_and_of_the_answer=mean,
                   hold=dict(guests=HOOKS // HOLD, hooks_with_a_bell=round(avg(a), 4), in_the_picture=round(shot[0], 4), answers_per_step=round(done_a, 4)),
                   racks=dict(guests=round(avg(people), 1), hooks_with_a_bell=round(avg(b), 4), answers_per_step=round(done_b, 4), sent_away_and_cast_again=thrown,
                              in_the_picture=dict(guests=len(there), hooks_with_a_bell=round(sum(x["n"] for x in there) / HOOKS, 4))),
                   our_racks=ours["racks"], times_as_many_guests=round(avg(people) / (HOOKS // HOLD), 2)))
