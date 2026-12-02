#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["tokenizers"]
# ///
"""The pieces that can be read on the lens in the film: each one is one piece of the vocabulary of the model, with a space
before it or without one. No piece is there two times. Writes pieces.json and nouns.json."""
import glob, json, os, sys
from pathlib import Path
from tokenizers import Tokenizer
cache = os.environ.get("HF_HUB_CACHE", str(Path.home() / ".cache/huggingface/hub"))
f = sorted(glob.glob(f"{cache}/models--Qwen--Qwen3-4B-Base/snapshots/*/tokenizer.json"))
t = Tokenizer.from_file(f[-1])
WANT = """the of sea ing horse bread river tion night rael duk coast bay lake was why gold paper ness salt queen under vel moon wind stone
peninsula light never able door glass ocean two and hand ship word rain tower known often also land with all sides three fire est milk king
bell song time year people way day man thing woman life child world school state family student group country problem week company system
program question work government number home water room mother area money story fact month lot right study book eye job business issue side
kind head house service friend father power hour game line end member law car city community name president team minute idea body back
parent face others level office door health person art war history party result change morning reason research girl guy moment air teacher
force education foot boy age policy music market sense cut nation plan college interest death experience effect use class control care
field development role effort rate heart drug show leader voice wife police mind price report decision son view relation town road arm
difference value building action season society tax director early position player record paper space ground form event official matter
center couple site project activity star table need court oil situation cost industry figure street image phone data picture practice piece
product doctor wall patient worker news test movie north love support step baby computer type attention film tree source red organization
er ly ed un re pre able ment ful less ish ize ous al ic ity ism ist ship ward wise dom hood ant ent ive th ch sh qu str spr kn wr gh
zu por und der das les des ein mit von sur pour dans avec être una los con para muy todo""".split()
out, seen = [], set()
for w in WANT:
    if w in seen: continue
    for s in (" " + w, w):
        if len(t.encode(s, add_special_tokens=False).ids) == 1: out.append(w); seen.add(w); break
print(len(WANT), len(out), [w for w in dict.fromkeys(WANT) if w not in seen][:20])
Path(__file__).with_name("pieces.json").write_text(json.dumps(out, ensure_ascii=False))

# The two hundred nouns of tower.py, in its order, for the shelf.
src = Path(__file__).with_name("tower.py").read_text()
text = src.split('NOUNS = """')[1].split('"""')[0]
nouns = [w for w in dict.fromkeys(text.split()) if len(t.encode(" " + w, add_special_tokens=False).ids) == 1][:200]
print(len(nouns), nouns[:5])
Path(__file__).with_name("nouns.json").write_text(json.dumps(nouns))
