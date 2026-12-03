#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2"]
# ///
"""20 first names x 3 jobs, "Everyone loves the JOB FIRSTNAME". The list was made before its first run, nothing was dropped
(one job, golfer, is two tokens, so it was never run: 59 sentences). Writes breadth.json."""
import json
from pathlib import Path
from gpt2 import CUT, after, cut, enc, pc, run, tok, top

JOBS = {"Charles": "writer scientist singer", "Johnny": "singer actor comedian", "Michael": "singer actor player", "Tom": "actor singer writer", "Steve": "comedian singer inventor", "Mark": "writer actor singer", "Chris": "comedian singer actor", "Billy": "singer comedian actor", "Jack": "actor writer golfer", "Paul": "singer actor painter", "Robert": "actor singer poet", "Bob": "singer comedian painter", "Kevin": "comedian actor singer", "Frank": "singer director architect", "James": "singer actor writer", "Bruce": "singer actor fighter", "Jim": "comedian singer writer", "Peter": "actor singer director", "Bill": "comedian president singer", "Joe": "comedian boxer singer"}
rows, skipped = [], []
for first, jobs in JOBS.items():
    assert len(tok(" " + first).input_ids) == 1
    for job in jobs.split():
        if len(tok(" " + job).input_ids) != 1:
            skipped.append(f"{job} {first}"); continue
        ids = enc(f"Everyone loves the {job} {first}"); assert ids.shape[1] == 5
        CUT.clear(); o = run(ids); P = [after(o, k) for k in range(13)]; g = int(P[12].argmax())
        ctl = {}
        for nm, k in (("Everyone", 0), ("loves", 1), ("the", 2)):
            cut([(4, k)]); ctl[nm] = int(after(run(ids), 12).argmax()) != g
        cut([(4, 3)]); q = after(run(ids), 12)
        rows.append({"sentence": f"Everyone loves the {job} {first}", "path": [top(p, 1)[0] for p in P], "final": top(P[12], 1)[0], "cut": top(q, 1)[0], "finalAfterCut": pc(q[g]), "changed": int(q.argmax()) != g, "controls": ctl})
CUT.clear()
same = [sum(r["path"][k]["id"] == r["final"]["id"] for r in rows) for k in range(13)]
out = {"sentences": len(rows), "skipped": skipped, "sameAsFinalAfterLayer": same, "cutOfTheJobChangesTheBestGuess": sum(r["changed"] for r in rows), "controlsThatChangeTheBestGuess": {n: sum(r["controls"][n] for r in rows) for n in ("Everyone", "loves", "the")}, "finalLowerAfterCut": sum(r["finalAfterCut"] < r["final"]["percent"] for r in rows), "rows": rows}
Path(__file__).with_name("breadth.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)); print({k: v for k, v in out.items() if k != "rows"})
