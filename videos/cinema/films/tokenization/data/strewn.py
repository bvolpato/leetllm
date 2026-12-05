#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = []
# ///
"""Not the run of the film: one single Shan letter in each hundred letters, as an earlier cut drew and said. strewn.py <folder of the sources>"""
import json, sys
from pathlib import Path
HERE = Path(__file__).parent
exec(compile((HERE / "corpus.py").read_text().split("out = {\"characters\"")[0].replace("Path(__file__)", "Path(sys.argv[0])"), "corpus.py", "exec"))
letters = "".join(long.split()); out = []
for k in range(5):
    eng, o = whole[k * CHARS: (k + 1) * CHARS], None
    o = list(eng)
    for j in range(CHARS // 100): o[j * 100 + 50] = letters[k * 4000 + j]
    rules = train("".join(o)); r = {"pile": k, "Shan": encode(test["article 1"]["Shan"], rules), "English": encode(test["article 1"]["English"], rules), "English without": encode(test["article 1"]["English"], train(eng))}
    out.append(r); print(r, flush=True)
size = 4000
e0, s0 = whole[:CHARS], long[:4000]
print("bytes of one page of Shan", len(s0.encode()), "share of the pile in bytes", round(len(s0.encode()) / (396_000 + len(s0.encode())), 4))
(HERE / "strewn.json").write_text(json.dumps(out) + "\n")
