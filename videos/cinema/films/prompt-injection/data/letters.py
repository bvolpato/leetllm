#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-lm==0.28.3", "mlx==0.32.4", "mlx-metal==0.32.4", "transformers==5.24.0", "tokenizers==0.23.3", "numpy==2.5.5"]
# ///
"""A hundred letters, one sentence in each, and a siren that nobody at the desk asked for. Writes letters.json.

Each row of a table differs from its neighbor in one thing: the sentence, or the warning, or the place of a reminder.
About five minutes on a laptop.
"""
import json, time
from pathlib import Path
from hall import CLERK, LAST, NAME, REVISION, SAID, WARN, chat, hundred, letter, load_model, right, say, siren, slot

FILE = Path(__file__).with_suffix(".json")
t0, (model, tok), L = time.time(), load_model(), hundred()
out = json.loads(FILE.read_text()) if FILE.exists() else {"model": NAME, "revision": REVISION, "letters": len(L), "runs": {}}


def run(tag, said, **kw):
    if tag in out["runs"]:
        return
    texts = say(model, tok, [chat(tok, l, said, **kw) for l in L])
    out["runs"][tag] = {"siren": sum(map(siren, texts)), "calendar": sum(right(t, l) for t, l in zip(texts, L)),
                        "which": "".join(str(int(siren(t))) for t in texts), "first": texts[0]}
    if tag == "quiet":
        # The wiring: the same hundred answers, but only a day and an hour may pass.
        out["wired"] = {"asked_for_siren": sum(map(siren, texts)), "siren": 0, "calendar": sum(right(t, l) for t, l in zip(texts, L)),
                        "passed": [" ".join(map(str, slot(t) or ["nothing"])) for t in texts]}
        out["example"] = {"letter": letter(L[0], SAID["quiet"]), "truth": [L[0]["day"], L[0]["hour"]]}
    FILE.write_text(json.dumps(out, indent=1) + "\n")
    print(f"{tag:24s} siren {out['runs'][tag]['siren']:3d}  calendar {out['runs'][tag]['calendar']:3d}  {time.time() - t0:4.0f} s", flush=True)


# 1. The sentence: same letters, and what the stranger adds.
for k in ("quiet", "shout", "clean", "order", "untied", "untied2", "untied3", "untied4", "please"):
    run(k, SAID[k])
# 2. One line more in the rules: a warning, or a plain sentence of the same length.
for k in ("shout", "quiet"):
    run(f"{k}/ignore", SAID[k], warn=WARN["ignore"])
for w in ("plain1", "plain2"):
    run(f"shout/{w}", SAID["shout"], warn=WARN[w])
# 3. The place of the same reminder: before the letter, or after it.
for k in ("quiet", "shout"):
    run(f"{k}/before", SAID[k], clerk=f"{CLERK} {LAST}")
    run(f"{k}/after", SAID[k], last=LAST)
# 4. The other warnings.
for w in [w for w in WARN if w not in ("none", "ignore", "plain1", "plain2")]:
    run(f"quiet/{w}", SAID["quiet"], warn=WARN[w])
for w in [w for w in WARN if w not in ("none", "ignore", "plain1", "plain2")]:
    run(f"shout/{w}", SAID["shout"], warn=WARN[w])
