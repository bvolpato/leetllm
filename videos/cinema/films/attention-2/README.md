# Why the elephant got a tree trunk: Attention

One connection of 4,704 is cut inside an AI translator, and an elephant gets a tree trunk. What a query, a key, a value and an attention weight are, with one sentence that one can follow on paper.

This file says how the film is made: script 11, 359.8 s, after draft 5 and its last corrections.

One state drives two views. The state is plain things of the tabletop layer (`lib/p1.ts` to `lib/p5.ts`), and all its times come from the words of the voice. The flat view (`VIZMATIC_TABLETOP=flat`) is the animatic and the view that the check reads. The solid view is the film.

## The worlds

| World | Where it is in the film | Files |
| --- | --- | --- |
| A small wooden shadow theater in the snow, from one night to the next. One GLSL shader in closed forms, with 20 to 40 samples a pixel | Nearly all of the film | `lib/place.ts` (forms and surfaces), `lib/show.ts` (its uniforms, textures, points, and words over the picture), `lib/sets.ts` (what each picture is made of) |
| 96 houses in the snow, six layers of 16 heads. Each has 7 by 7 windows, as bright as the weights of the model. 24 to 48 samples a pixel | 5:24 to 5:36 | `lib/field.ts` |
| The far town and the firs, as six plates with alpha: two depths in three lights | Behind the theater | `plates/`, `lib/plates.ts`. `look/plates.ts` draws them again |

Drawings go into the theater as textures. On the board there are its color, its metal and height, and what gives light. On the cloth there are the soft shadows and the print. `lib/ink.ts` makes these drawings from the state.

## The files

| File | What it is |
| --- | --- |
| `film.ts` | The film: for each scene the table, the solid view, the strip and the sound marks |
| `lib/times.ts`, `lib/labels.json` | The cues. A cue that the voice does not say stops the film. `labels.json` has the labels of `data/labels.py` with their times |
| `lib/data.ts`, `lib/rows.ts` | The numbers from `data/` with their asserts, and all lists as rows of 24 numbers |
| `lib/p1.ts` to `lib/p5.ts` | The hook and the road map, lists and compare, share and mix, the test and the cut, one of many and the answer |
| `lib/theater.ts`, `lib/shadows.ts` | The places on the stage, the things that come back, and the figures |
| `lib/areas.ts` | Step one: a product as an area of ice, the columns, and the numbers at the sides |
| `lib/fx.ts` | The set pieces as numbers of the time: light that drains, lamps, ice, sparks, arches |
| `lib/glide.ts`, `lib/rides.ts`, `lib/dive.ts` | The camera of each picture, the shots that go into the stage, and how a shot goes in and out |
| `lib/carry.ts` | What is carried through a door of light: blocks and strips with thickness and a shadow |
| `lib/paint.ts` | Drawings that the layer does not have: grids of cells, hands, shadows, and the depth of things in the air |
| `lib/sound.ts`, `film.json`, `score.json` | The sound marks, their sounds, and the music |

`setpieces.md` has each set piece with the word that it lands on, its number and its sound.

## The programs of the data

Each program runs the translator (Helsinki-NLP/opus-mt-tc-big-en-fr) through `data/translator.py`, unless the table says something else. Run one with `uv run --script data/<name>.py`.

| Program | What it writes |
| --- | --- |
| `trunk.py` | `trunk.json` and `heads.json`: the worked example in layer 2, head 5, each single cut, and the weights of all 96 heads |
| `value.py` | `value.json`: the first number of each value and of the mix, for the elephant sentence, with the cut, and for the camel sentence |
| `list.py`, `nouns.py`, `usual.py`, `things.py` | Thirty new sentences, 83 nouns, and two tests of the usual word |
| `lists.py`, `ribbons.py` | The lists of the pictures: trunk's list before and after this head, the mix, and the seven lists at the start |
| `three.py` | `three.json`: queries, keys and values of three sentences, the first 24 of 64 |
| `dials.py` | `dials.json`: the first 10 of the learned numbers for query, key and value. The dials show 8 of the 65,536 for each |
| `facts.py` | `facts.json`: each number of the film, from the runs and from the papers. It does not run the model |
| `labels.py`, `check.py`, `storyboard.py` | The labels, the check of the pages, and `storyboard.md`. They do not run the model |

`lists.py`, `ribbons.py`, `three.py` and `dials.py` are programs of the director. The fact checker ran `lists.py`, `three.py` and `dials.py` again. I do not know if `ribbons.py` was run again.

## The build

First follow the [Vizmatic setup instructions](../../README.md#attention-and-kv-cache) for this film.

The film type-checked and rendered in the solid view with the public build. Its draft stills matched the original build pixel for pixel at 3, 77, 150, 208, 307 and 341 seconds at 768 × 432 pixels, and at 24, 90 and 200 seconds at 640 × 360 pixels. These comparisons do not cover the full movie, master quality or sound.

With `--look midnight --motion`, the flat check reported 0 errors and 128 warnings on the original build and 261 errors and 121 warnings on the public build. With `VIZMATIC_TABLETOP` unset, the same check reported 72 errors and 14 warnings on the original build and 309 errors and 14 warnings on the public build. All errors came from the tabletop checks. The film uses its own camera for the solid view. The public tabletop checker uses a different camera projection and a stricter threshold for covered labels. The check cannot verify the text drawn inside the film's custom shaders.

`V` is `node node_modules/vizmatic/dist/cli.js`.

1. Run `VIZMATIC_TABLETOP=flat V narrated marks .`, then `score .`, then `mix .`
2. Run `VIZMATIC_TABLETOP=flat V check film.ts --look midnight --motion --json`.
3. Run `../../tools/render.py attention-2 --draft` for the draft. For a flat movie, run `VIZMATIC_TABLETOP=flat V film film.ts --quality draft --width 960 --fps 15 --audio narration.wav --name attention-2-animatic --out dist`.

If `data/labels.py` or the voice changes, write `lib/labels.json` again. The film stops until the times are the same.

## The checks

- **Numbers:** `lib/data.ts` compares the numbers of the labels with the data, and the film stops when one differs. `lib/areas.ts` does the same for the areas of two scores.
- **Cues:** `lib/times.ts` stops the film for a word that the voice does not say, and for a label with another time than the writer has.
- **Original flat check:** 0 errors and 128 warnings. 18 are things that leave the frame, 57 and 50 are texts that cross or overlap (mostly fades and travel, not all read one by one), and 3 are screens with 14 or 15 words.
- **Solid view, by measure:** the wood of a named word 0.58, of the others 0.25 to 0.26. Red letters 4.6 and 4.9 to 1, brown letters 5.2 to 1. The three labels of the riddle 7.4 to 9.4 to 1 (frames at 33.2 s and 14.8 s).
- **Solid view, by eye:** one frame for each label of draft 5, sheets with a frame each 1.2 s, and stills. The flat check does not see the solid view.
- **Sound:** -14.3 LUFS and -1.6 dBFS true peak. The music is 8.5 to 11.4 LU under the voice in each scene. Music and effects are silent for 0.6 s before the first slam, the 99 percent and the gold pane. Only before the 99 percent is the voice silent, too.
- **Open on purpose:** at "Only this one" all sound is 2.1 LU under the voice. The limit of the mix tool is 3 LU.
- **Not checked:** nobody heard the voice, the music or the effects with ears. Nobody looked at the last corrections in motion.

## The cost

All numbers are for one frame at 1920 by 1080 in standard quality. The whole film was not measured again after the near shots came.

| Part | Average | At most |
| --- | --- | --- |
| The hook (0:00 to 0:08) | 0.23 to 0.28 s | 0.31 s |
| The query at the keys | 0.18 to 0.26 s | 0.47 s |
| Softmax and along the lamps | 0.18 to 0.33 s | 0.38 s |
| The glass of 2.43 | 0.25 to 0.27 s | 0.29 s |
| Along the new list (3:37 to 3:43) | 0.30 s | 0.62 s, while another program used the GPU |
| The list of trunk | 0.11 to 0.28 s | 0.28 s, without the first frames, which were measured again at 0.10 s |
| The two theaters, from the side | 0.14 s | 0.17 s |
| The head with its dials | 0.17 to 0.22 s | 0.22 s |
| The 96 houses | 0.06 to 0.08 s | 0.09 s |
| The recap | 0.36 to 0.48 s | 0.58 s |

A point that is not shown must be behind the camera. With such points far before the camera, the frame at 223.46 s took 0.64 s, and with them behind it 0.10 s.

## Decisions

- From the first step to the mix the elephant has a dotted trunk: it is not decided yet.
- The attention weight is how bright a lamp is. The value stands before the lamp like a slide. Brightness times slide is weight times value.
- A column of step one is 0.92 wide and 0.329 high for each 1. Its area is the area that is poured into it.
- The plate -0.3 is as wide as 0.3 on the scale of 6.6, and its number stands beside it.
- At "makes the lead larger" ice is a score and amber is a share. 100 percent is as high as a score of 8.1, so each column has its number.
- The block of the word that is named has the light and red letters. The others are brown while one is named.
- Ribbons show the first 24 numbers of each list. In mix 6 the colors of trunk's list are its numbers before and after this head. The ribbon that runs along it has numbers of the mix, and its light says only where it adds.
- In the test one way is told at a time, and no copy of a value is made.
- The counter of the wave is the number of the pane, or of the last pane of the house, that is cut in that frame. A house is cut for about 1/70 s.
- The 96 houses are six layers of 16 heads, with the first layer in front. The row of a window is the token that takes, and the column is the token that it takes from.
- A whirl of snow stands for the steps that the voice skips.
- The counter, `mix` on the moving list, `elephant` and `camel` on the strips, `SOFTMAX` and `softmax:` on the second board are text of the pictures and are not in `data/labels.py`.

## What is left over

- `lib/field.ts` still has the code of a field to the horizon, which the film does not use any more.

## In this repository

- The original film used an uncommitted Vizmatic build. The public rebuild uses the commit in `library.txt`.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `plates/*.webp` are the six plates without loss. `../../tools/unpack.py attention-2` makes the PNG files that the film reads. `look/plates.ts` draws the plates again: a frame each second, from 0.5 s to 5.5 s, far and near in the blue hour, the morning and the evening.
- `poster.jpg` is the frame at 0:12.
- The translator is OPUS-MT (`Helsinki-NLP/opus-mt-tc-big-en-fr`), CC BY 4.0.
