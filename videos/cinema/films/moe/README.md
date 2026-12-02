# Every Pipe Is Paid For

A machine with a trillion parts uses three in a hundred for a word. In the film, voices of an organ stand for the experts of a mixture of experts. The router draws eight for each word.

## What is the run, and what is staging

- The run (`data/*.py`, `data/facts.json`, checked by `lib/data.ts` when the film is built): the eights of each word on each of the 24 floors of `granite-3.1-1b-a400m-base`, the scores of the levers, the height of each sleeve on floor 0 (the softmax of the scores of the eight), which 192 pipes stand in the turn, which eight the next word calls, the 49,152 scores and 0 changes, and the line of the last scene.
- Staging: the order, push, bend and look of the fall (a rigid body run in `data/fall.py`: it was run about six times while its order and pushes were changed, and the last run was used), what the pipes sound like, which 32 of the 1,000 pipes of the great organ speak (Kimi K2 is not run; only the counts 1,000, 32, 11 and 21 are from its card), and the eight knobs of the wall of the first shot.
- The sleeves of floors 1 to 23 have one height for all eight, because the film has the shares of floor 0 only.
- The cups of the next word ("east") are drawn on floor 0 only. There the whole machine and the torn one draw the same eight. On floors 1 to 23 the torn machine draws other sets, which are not in facts.json, so the film draws none.
- "They split the big words from the little ones": the claim rests on 683 pieces (two big words share 4.06 of 8 on floor 0, two little ones 3.93, a big and a little one 1.13). The board shows six words of the line of the last scene: sun, sets, west (4, 7, 4 of 8 shared) and the, in, and (4, 3, 6), and 0.33 across. So the two groups of the picture stand apart more than the mean does. The knobs of the board are sorted by these six words. A first version used "east" in place of "sets" (7, 7, 7), and it overstated the claim more.
- Floors 4 to 8: first the eights of "stream", and then the eights of "loan". Floors 4 and 5 do not move, as they are the same. From floor 6 the knobs that move are the knobs that differ. This is one pair: 29 of 32 carries the claim.
- The walk shows the first four of the 24 floors of the small organ at 0.42 of its size, before the great one. In the shots after it, the small organ has its own size and stands alone in the hall.
- The window that opens in the turn, and the light that it gives, are staging. Mean light of the frame: 126 before, 161 after the fall.

## Files

`lib/hall.ts` (the hall and the organ, rays in GLSL), `lib/knobs.ts` (knobs, boards, rolls), `lib/comb.ts` (levers, solids), `lib/wreck.ts` (the fall), `lib/dust.ts`, `lib/chips.ts`, `scenes/`. `sound.py` writes the organ, the held chord and the blows. `data/fall.lzma` has the run of `data/fall.py` in a small form: `data/fall_unpack.py` makes `data/fall.json` of it, which the film reads. `data/fall_pack.py` makes `fall.json` from a new run.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `data/fall.json` (2.2 MB) is in git as `fall.lzma`. Run `uv run data/fall_unpack.py` before the film.
- `data/routes.pt` (1.6 MB) is not in git. `uv run data/route.py` makes it, and only `data/facts.py` reads it.
- The text in `data/corpus.json` was written for this film.
- Fonts: Abril Fatface and Gloock, SIL Open Font License 1.1 (`assets/fonts`).
