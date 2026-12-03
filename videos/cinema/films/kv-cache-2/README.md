# The KV cache: why the first word is slow

An AI model waits before its first word, and then writes fast. It keeps the keys and values of your text in the KV cache. What they are, why the model may keep them, when it must start again, and what that costs.

**State:** all pictures are made for script 11 (5:57.9).

One state (`lib/`) drives two views at the timing of the voice. All times are cues of spoken words. If a beat does not say the words, the film stops.

| File | What it is |
| --- | --- |
| `film.ts` | The film. `VIZMATIC_TABLETOP=flat` is the animatic. The other view is the place |
| `setpieces.md` | The set pieces: what they show, the number that drives each one, and its sound |
| `lib/times.ts`, `lib/data.ts` | The cues, the labels of the writer (`data/check.json`), and the numbers with their checks |
| `lib/hook.ts` to `lib/recap.ts` | What is in each picture, as things of the tabletop layer |
| `lib/kit.ts` | A token, a key (tag with a hole), a value (drawer), a query (light), a wait (bar), a watch |
| `lib/sound.ts`, `film.json`, `score.json` | The sound marks, the effects, and the music |
| `place/solid.ts` | Which world is there when, the cameras, the flights on the wall, and the state of the shaft |
| `place/relief.ts` | The things of the flat state with thickness, glass, frost, shadows and print, in GLSL |
| `place/well.ts`, `place/rings.ts` | The small shaft, cut open in a cliff of chalk: one token is one ring. Its state by the voice, its splinters and its sparks |
| `place/wall.ts`, `place/mouth.ts`, `place/inside.ts`, `place/first.ts`, `place/field.ts` | The other worlds: the wall straight on, the large shaft from above and from inside, the page with the watch, and the chip with 250 shafts |
| `place/events.ts`, `place/journey.ts`, `place/deep.ts` | The set pieces: splinters, sparks, frost and light on the wall, the words that fly, and the cameras and states inside of the large shaft |
| `place/air.ts`, `place/fly.ts`, `place/pieces.ts` | Dust, sparks, embers and streams, words of light in space, and splinters that fly past the lens. All of it is a function of the time |
| `place/common.ts`, `place/grass.ts`, `place/light.ts` | Chalk, grass, the closed form of the shaft, and the light of the day |
| `data/rows.py`, `data/rings.py`, `data/digits.py` | The programs of the director: rows of the other texts, 128 searches, the real numbers of the 2,743 rings, and the digits on the glass (keys with two decimals, values with three) |

Vizmatic supplies the tabletop state, layout and flat view. The film draws the solid view with its own shaders.

What the pictures say:

- A ring is one token. Its left half is the key in amber, its right half the value in teal. The numbers are brighter and darker parts: a key is gold for plus and crimson for minus, a value is turquoise for plus and indigo for minus. In look 2 the two lists have the colors of the series and their numbers, and are cast in glass before the eye.
- A ring of the small shaft has the four numbers of its key and the four of its value. A ring of the large shaft has 28 layers in each half, from the front to the back, and two real numbers of head 1 for each (`data/rings.json`). While the camera is fast, they are streaks: the numbers of one token of 24.
- The camera of the small shaft looks straight on, with the picture moved: what stands stays upright on the screen. Three more cameras are only in the scenes of the rings (`TAKES` in `place/solid.ts`): up from the disc, straight down from the grass, and at the glass. They show the shaft as a whole tube, not cut open. During them the words stand on the screen, and the tokens at the left are not there.
- In again 1 and again 2 the eight numbers of a ring are side by side on its front, with their digits. Before Her and after it, the 40 digits of the first five rings are the same. After Anna 47 of 48 are other digits, and one is the same (the second number of the key of `·saw`, -0.45). In these two shots the rings are nearer to each other than in the wide view.
- The name of a ring is on its glass when it is near: `·rabbit` in look 5 and 6 and in keep 9, then `·fox`.
- In question one the query is one ring of light. It goes up to each key and comes back to the newest token.
- The wait bars end in the picture. The first and the third one have the same length: their work is 2,743 and 2,740 tokens, and the measured ratio is 0.8 to 2.1. The second one is 4.7 percent of the first (measured: 1.2 to 5.4). In the long wait the hand of the watch races.
- In cost 1 the strip has 16 times 3,584 cells: 57,344, the numbers of one token. The left half is amber (keys), the right half is teal (values). It shows how many, not which.
- In hook 4 the first three rings are there before the words, because they are the tokens of the chat program. The next 24 rings are the first 24 tokens of the page. The first one closes on the word memory. All rings fill together on "the KV cache", when the light goes round.
- In keep 6 the counter is the part of the 2,743 rings that the camera has passed. The camera stops near the model, about 10 rings over it. Each hundredth ring has a bright edge.
- In keep 5 the rings 7, 8 and 9 go up and fall in once more. There is no tenth ring.
- In keep 1 and 2 a brick of a stack is one key and one value that one pass made. The names `key` and `value` are under the stacks. The sum shows `= 30` when the four stacks are complete.
- In keep 12 the 90 runs go past as one row: the word of the text, the ring that is stored, the word that it wrote. They are the ordered pairs of the ten animals of `facts.json`, and each one adds a check to the circle. In each frame the name on the ring is the word that it wrote. The ring shows only its halves, because the numbers of these animals are not in the data. The order of the runs is the order of the list.
- In again 4 the wall is dark, but for the last ring. Its query is a ring of light that goes up past the rings and comes back. The long bar and the short one below it have the scale of the other bars (the short one is 4.7 percent).
- In recap 1 the same query comes up past the rings to the rim, as wide as the shaft, and goes back down.
- The word fox is written before the voice says it (keep 11), after 0.6 s of silence. The last break (keep 2) and the dark (again 7) come after 0.6 s of silence too.
- In keep 13 the value half of the ring of rabbit runs out, and the numbers of the value of fox come in.
- In again 7 the dark starts at "You see this as darkness" and goes down one ring after the other, faster and faster in rings, so that one can see it all the way. The first three rings stay.
- In `look 7` each of the 128 queries is one light. It starts at the newest token, goes to the ring of the token that it takes most from, and comes back into the word. The size of a light is that share. Ours is the first one.
- The 250 shafts of the chip are 10 times 25. They have one size, as the label says. Each of the three pages with a lantern is the text of one user. The labels `look.q`, `keep.q` and `again.q` are in the strip, and the voice alone says `cost.next`. The needle of light and the 250 shafts have an amber half and a teal half, as a ring. The needle of light is not to scale with the page: the two numbers are the comparison.
- The three bars "wait" have one scale, in the hook and in the recap. They have no seconds, and each one ends in the picture with a mark.
- The flat view has short names in the strip, and no numbers on a value while a label covers it: that is for the check only.

The cliff has the hours of the day: a cool morning in question one, noon in question two, late gold in question three, and the blue hour in the cost (`HOURS` in `place/light.ts`). The dark is a cloud that takes the sun and leaves one beam, so that what gives light is the brightest thing (`DIM` in `place/light.ts`).

First follow the [Vizmatic setup instructions](../../README.md#attention-and-kv-cache) for this film.

The film type-checked and rendered in the solid view with the public build. Its draft stills matched the original build pixel for pixel at 3, 77, 150, 208, 307 and 341 seconds at 768 × 432 pixels, and at 24, 66, 74, 90 and 200 seconds at 640 × 360 pixels. These comparisons do not cover the full movie, master quality or sound.

With `--look midnight --motion --text-size 44`, the flat check reported 0 errors and 86 warnings on the original build and 57 errors and 40 warnings on the public build. With `VIZMATIC_TABLETOP` unset, the same check reported 2 errors and 13 warnings on the original build and 75 errors and 13 warnings on the public build. All errors came from the tabletop checks. The film uses its own camera for the solid view. The public tabletop checker uses a different camera projection and a stricter threshold for covered labels. The check cannot verify the text drawn inside the film's custom shaders.

How to build it (`V` is `node node_modules/vizmatic/dist/cli.js`): `V narrated marks .`, `V narrated score .`, `V narrated mix .`, then the render tool. The flat check is `VIZMATIC_TABLETOP=flat V check film.ts --motion --text-size 44`.

## In this repository

- The original film used an uncommitted Vizmatic build. The public rebuild uses the commit in `library.txt`.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `poster.jpg` is the frame at 0:38.
- Text: *Alice's Adventures in Wonderland*, chapter 1, by Lewis Carroll, is in the public domain (Project Gutenberg 11, `data/alice-chapter-1.txt`).
