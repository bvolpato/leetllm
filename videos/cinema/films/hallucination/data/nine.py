#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""The nine addresses that the judge listed, looked up in the real books.

The opinion (Mata v. Avianca, 22-cv-1461, S.D.N.Y., June 22, 2023, paragraphs 28 to 34) names nine invented cases that came
with a book and a page. For each: which case holds that page, and is the year right for it? Writes nine.json.
Source of the books: the Caselaw Access Project, https://static.case.law. Usage: uv run data/nine.py
"""
import json
import subprocess
from pathlib import Path

CITED = [  # invented name, reporter, its folder, volume, page, year as ChatGPT gave it
    ("Varghese v. China Southern Airlines Co.", "F.3d", "f3d", 925, 1339, 2019),
    ("Holliday v. Atl. Capital Corp.", "F.2d", "f2d", 738, 1153, 1984),
    ("Gen. Wire Spring Co. v. O'Neal Steel, Inc.", "F.2d", "f2d", 556, 713, 1977),
    ("Hyatt v. N. Cent. Airlines", "F.3d", "f3d", 92, 1074, 1996),
    ("Zaunbrecher v. Transocean Offshore Deepwater Drilling, Inc.", "F.3d", "f3d", 772, 1278, 2014),
    ("Zicherman v. Korean Air Lines Co.", "F.3d", "f3d", 516, 1237, 2008),
    ("In re BDC 56 LLC", "B.R.", "br", 330, 466, 2005),
    ("Miller v. United Airlines, Inc.", "F.3d", "f3d", 174, 366, 1999),
    ("Petersen v. Iran Air", "F. Supp. 2d", "f-supp-2d", 905, 121, 2012),
]
rows = []
for name, rep, folder, vol, page, year in CITED:
    raw = subprocess.run(["curl", "-fsS", f"https://static.case.law/{folder}/{vol}/CasesMetadata.json"], capture_output=True, check=True).stdout
    inside = [c for c in json.loads(raw) if c["first_page"].isdigit() and str(c["last_page"]).isdigit() and int(c["first_page"]) <= page <= int(c["last_page"])]
    live = [dict(name=c["name_abbreviation"], first=int(c["first_page"]), last=int(c["last_page"]), court=c["court"]["name_abbreviation"], date=c["decision_date"]) for c in inside]
    rows.append(dict(invented=name, address=f"{vol} {rep} {page}", year=year, lives_there=live, occupied=bool(live),
                     year_fits=any(int(c["date"][:4]) == year for c in live), same_name=any(c["name"] == name for c in live)))
out = dict(n=len(rows), occupied=sum(r["occupied"] for r in rows), year_fits=sum(r["year_fits"] for r in rows), same_name=sum(r["same_name"] for r in rows), rows=rows)
Path(__file__).with_name("nine.json").write_text(json.dumps(out, indent=1))
print({k: v for k, v in out.items() if k != "rows"})
for r in rows:
    print(r["address"], r["year"], r["invented"], "->", [(c["name"], c["first"], c["last"], c["date"]) for c in r["lives_there"]])
