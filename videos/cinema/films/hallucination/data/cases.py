#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""The real books: every case of the Federal Reporter, Third Series, and how often the books mention it.

Source: the Caselaw Access Project, https://static.case.law/f3d/<volume>/CasesMetadata.json (public domain).
It downloads what is missing into the cache and writes cases.json there. A mention of a case is one citation of it
in an opinion of the same series, with the number of times that opinion cites it (`weight`).
"""
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

CACHE = Path.home() / ".cache/leetllm-cinema/hallucination"
RAW = CACHE / "f3d"
RAW.mkdir(parents=True, exist_ok=True)
BASE = "https://static.case.law/f3d"
fetch = lambda path: subprocess.run(["curl", "-fsS", "--retry", "2", f"{BASE}/{path}"], capture_output=True, check=True).stdout

volumes = sorted({v["volume_number"] for v in json.loads(fetch("VolumesMetadata.json"))}, key=int)
cases, mentions, opinions = {}, Counter(), Counter()
pages = {}
for v in volumes:
    f = RAW / f"{v}.json"
    if not f.exists():
        f.write_bytes(fetch(f"{v}/CasesMetadata.json"))
    last = 0
    for c in json.loads(f.read_text()):
        page = c["first_page"]
        if not page.isdigit():
            continue
        end = int(c["last_page"]) if str(c["last_page"]).isdigit() else int(page)
        last = max(last, end)
        cases[c["id"]] = dict(
            id=c["id"], name=c["name_abbreviation"], vol=int(v), page=int(page), last=end,
            court=c["court"]["name_abbreviation"], year=int(c["decision_date"][:4]), date=c["decision_date"],
            docket=(c.get("docket_number") or "").strip(), words=c["analysis"]["word_count"],
        )
        for x in c.get("cites_to") or []:
            for target in x.get("case_ids") or []:
                if target != c["id"]:
                    mentions[target] += x.get("weight", 1)
                    opinions[target] += 1
    pages[int(v)] = last
for i, c in cases.items():
    c["mentions"], c["opinions"] = mentions[i], opinions[i]
out = dict(volumes=len(volumes), cases=list(cases.values()), pages=pages)
(CACHE / "cases.json").write_text(json.dumps(out))
print(len(volumes), "volumes,", len(cases), "cases", file=sys.stderr)
