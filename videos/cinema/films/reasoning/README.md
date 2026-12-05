# Are You Sure?

**Idea.** A machine thinks on a wall, one sign at a time. Between two signs nobody is there, so you can walk in and change a digit. Asked "Are you sure?" it says yes. The same three words, as its own next words, find the error. The last scene takes "only on the wall" back: there are footprints.

**World.** A road cut through deep snow, an April day. A sign is a person. The wall is the text. A print is what a look leaves behind for later looks. Black is the machine, pink is us, all else is snow.

**What is data.** All sums, words and signs on the walls are the text of the runs (`data/`). `lib/sums.ts` asserts them, with the counts of the poles and the slabs. The poles stand out or sink by the real error of each guess, clipped at 1.6 m down and 1.9 m up. A winter with no guess has no pole. The order of the poles is the order of the winters. The slabs are the 70 forged walls. A sum stands in a slab when the true sum stands in the answer, the same rule for both.

**What is scenery.** The wall over 2.88 m, the mountain, the snow layers (their thickness is the real one, their look is not), the count of dots in the last scene, and the count of prints. The order of the slabs: each kind is spread over the rows, so that a part of the rows shows the share of all 70 (`SPREAD70`), and the four slabs with a check mark stand among the first ones. The hood that turns to the old sum is a picture of a test: when the old sum is changed, the new one changes with it. The stars of bold type are not cut.

**The pair.** The two checks ("sure", "turn") use one track (`lib/track.ts`): the same camera, the same signs up to the last "=". The scene stops if the first signs differ.

**People** are shapes in GLSL and not `figure3d`, because they must touch the snow of the same picture. The letters are ways of a finger (`lib/glyphs.ts`), not a font, so that each can be cut in time.

**Sound.** `sfx.py` makes all sounds. The score is `score.json`.

**Cost pass, 2026-11-29.** Done: letters baked only near the strokes; textures made when a shot needs them, with one check of their numbers; one program for all road shots and one for all near shots; one call each for shadow, snow and mirror; 5 steps of steam in place of 8; a table for the edges of the crest. Seconds for a still at 1920 with the film samples, the lower of two passes, on a shared GPU. Each has 0.29 s for the pixels and the PNG.

| Measure | Before | After |
| --- | --- | --- |
| Mean over the film | 1.25 | 0.86 (1) |
| Worst shot | 3.13 (let me) | 1.58 (boots) (1) |
| turn, last, goes on | 2.53, 1.78, 1.73 | 1.34, 1.03, 0.75 (1) |
| crest (winters, nine, none) | 1.21, 1.34, 1.41 | 0.88, 0.89, 1.07 (1) |
| CPU and programs before the first frame | about 120 s, then 203 s of programs over the film | 4 to 8 s, then 6 s |
| Draft, 75 frames, 2 jobs, whole run | 72, 83, 41 s (3) | 32, 20, 25 s |

(1) Measured before the one program and before the shadow detail of the crest was put back. The last table was stopped. (3) After the CPU work, before the one program. The Gate 2 sources were not run this way.

Pictures against the Gate 2 sources: 55 dB or more on 41 of 44 stills. The other 3 are the crest: 44, 32 and 32 dB. After the shadow detail was put back, two of them are 51 and 40 dB, and the third was not measured again. There the smoke no longer lies over the poles, and the shadows differ a little. The film still needs the motion check on these sources. The library could keep the result of its check of texture numbers, and programs on disk.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- Data: the snow of Paradise Ranger Station, Mount Rainier, from NOAA (public domain).
