# It Reads You Once

Lessons: kv-cache-paged-attention-llm-serving, deep-dive-vllm. Catalog title: "It Rereads Everything".

**The idea.** A model writes one word at a time, and for each one it needs all words so far. What it computes from an old word never changes, so it is kept: a key and a value. From then on the model uses the notes and not the word.

**The world.** A bell tower with a casting pit, on a gray day of rain. A word is cast as a bell one time. A fork in the bell is its key, the bell is its value. Fire orange is work, verdigris green is what is kept. The stone is the model, the hooks are the memory, a rack of 16 hooks is a block, and the slate by the door is the block table.

**What is data and what is scenery.**

- Data: how full the three wells are (102, 134 and 191 of 500 hooks: 20.4, 26.8 and 38.2 in a hundred, figure 2 of the paper); the 153 bells and the 1,895 held hooks of the guest with the chain; the pins of the patch that changes (416 numbers of the value of "Hello", 26 by 16, where the early bell has its largest numbers, and not where the two differ most); the 114,688 places and all letters of Macbeth; the pins of the two HELLO bells; the numbers in the stone; each of the 32,768 hooks in the pictures of the tower (16 guests with held hooks, 10,395 bells, 89 guests with racks, our seven racks); the numbers on the slate; how loud each of the five bells by ANNA is; 500,500; 5,619,712 and 0; 132 of 132; the words on the phone (the start of the talk or its end, as the phone is scrolled).
- Scenery: the crack (it runs in the mortar: notes never damage weights), the chain and where it runs, the mirrored side of the casting hall, the band of gold of the fast move along the row (the bells are drawn out there, so that a frame rate does not show them run backward), the hall with one bell (GOODBYE stands for the last word before the name; the model asks from the comma after it), the pit, the hall, the size of things, the outside of the tower, the people, the pitch of the bells, the relief on bells that are not named above, which beam a bell hangs on in a near picture, and the racks of the shot "one at a time, wherever there is room".
- The four words that the casting hall shows are the first words of the talk of the film, with the full stop as a bell of its own. The marks of the chat before them have bells too, and are not shown.
- The first picture after the fire goes out shows the same talk. The 99 bells of "not one had moved" are the 98 places before the changed word and the word.

**What the film checks while it is built.** `lib/shaft.ts`, `lib/macbeth.ts` and the scenes stop when a number of `data/facts.json` or `data/tower.json` is not the one that the film says.

**Voice.** The name Anna has a phonetic form in `script.json`, because the voice said it as "On it".

**Samples.** 16 for each pixel. The stroke has 32 (a fast bell and drops out of focus), and the move along the row has 32 (its shutter is 1/24).

**Sound.** Bells, molten metal, chains, the question and the stroke are made by `sfx.py` from the marks of the scenes (`audio/marks.json`). Fire, rain, chalk and stone are of the library. The rain starts with the cold half of the film, stops before the stroke, and comes back at the end.

**Make it.** `vizmatic narrated marks .`, `uv run --script sfx.py`, `vizmatic narrated build .`. After a change of the timing, run `sfx.py` again before the mix.

**What is not shown.** The swap was run on one small model. It is not tested on a large one. "It answers what it heard" is true for this run.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- Text: *Macbeth* by William Shakespeare is in the public domain.
- Fonts: Old Standard (SIL Open Font License 1.1) and Homemade Apple (Apache License 2.0), in `assets/fonts`.
