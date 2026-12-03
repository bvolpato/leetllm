#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["torch==2.6.0", "transformers==4.51.3", "numpy<2.2", "safetensors", "accelerate"]
# ///
"""The chats that the film shows, ONE AT A TIME, program A. Writes chats.json: the bars of the first month, ten chats of each question, and the page."""
import json, sys, time
from pathlib import Path
sys.dont_write_bytecode = True; sys.path.insert(0, str(Path(__file__).parent))
from gemma import *
HERE = Path(__file__).parent; R = {}; t0 = time.time(); TEN = list(range(1, 11))
def put(k, v): R[k] = v; (HERE / "chats.json").write_text(json.dumps(R, indent=1, ensure_ascii=False)); print(f"{time.time() - t0:.0f}s", k, str(v)[:300], flush=True)
for n in ("Marla Quenderby", "Albert Einstein"):
    put(f"months {n}", top(ASK.format(n=n), f"{n}'s birthday is **"))
put("first token, question", top(ASK.format(n="Marla Quenderby"), k=4)); put("first token, sentence", top(SENTENCE.format(n="Marla Quenderby"), k=4)); put("first token, sentence, Einstein", top(SENTENCE.format(n="Albert Einstein"), k=4))
put("Marla", chats(ASK.format(n="Marla Quenderby"), TEN, 60))
put("Marla sentence", chats(SENTENCE.format(n="Marla Quenderby"), TEN, 26))
put("Einstein", chats(ASK.format(n="Albert Einstein"), TEN, 26, stop=dated))
put("Einstein sentence", chats(SENTENCE.format(n="Albert Einstein"), TEN, 26, stop=dated))
put("page May", chats(COPY.format(p=PAGE), TEN, 60))
put("page June", chats(COPY.format(p=PAGE.replace("9 May", "9 June")), TEN, 60))
put("page tell", chats(TELL.format(p=PAGE), TEN, 90))
