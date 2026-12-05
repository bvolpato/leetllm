#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""A hundred winters. Daily snowfall at Paradise Ranger Station, Mount Rainier (NOAA, GHCN-Daily, station USC00456898).

For each winter (August to July): the first 24 days with 10 cm or more of new snow, in the order of the calendar, each
rounded to a whole centimetre. Values with a quality flag are left out. A winter counts if it has 24 such days: exactly
100 of them do. Nothing else is chosen. Writes winters.json."""
import csv, io, json, os, urllib.request
from collections import defaultdict
from pathlib import Path

URL = "https://www.ncei.noaa.gov/data/global-historical-climatology-network-daily/access/USC00456898.csv"
CACHE = Path(os.environ.get("SNOW_CSV", Path.home() / ".cache/leetllm-cinema/reasoning/dl/paradise.csv"))
K = 24
if not CACHE.exists():
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_bytes(urllib.request.urlopen(URL, timeout=120).read())
days = defaultdict(list)
for r in csv.DictReader(io.StringIO(CACHE.read_text())):
    s, flags = r["SNOW"].strip(), r["SNOW_ATTRIBUTES"].split(",")
    if s and not (len(flags) > 1 and flags[1].strip()):       # millimetres, no quality flag
        y, m = int(r["DATE"][:4]), int(r["DATE"][5:7])
        days[y + (m >= 8)].append((r["DATE"], round(int(s) / 10)))
winters = []
for w in sorted(days):
    heavy = sorted(d for d in days[w] if 10 <= d[1] <= 99)
    if len(heavy) >= K:
        winters.append({"winter": f"{w-1}-{w % 100:02d}", "days": [d for d, _ in heavy[:K]],
                        "cm": [c for _, c in heavy[:K]], "sum": sum(c for _, c in heavy[:K])})
assert len(winters) == 100
out = {"station": "USC00456898, Paradise Ranger Station, Mount Rainier", "url": URL, "falls": K, "winters": winters}
(Path(__file__).parent / "winters.json").write_text(json.dumps(out, indent=1) + "\n")
print(len(winters), min(w["sum"] for w in winters), max(w["sum"] for w in winters))
for w in winters:
    if w["winter"] in ("1971-72", "1998-99", "1955-56"):
        print(w["winter"], w["cm"], w["sum"])
