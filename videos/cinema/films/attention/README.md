# How a Word Decides Where to Look

Change one word, tired to wide, and the word "it" looks at something else. The film shows how: a word asks, every word offers, the match splits a fixed budget of light, and the word becomes a mix of what it looked at. Then every word does this at once, in 144 circles, and in 9,216.

| Start | Scene | What happens |
| --- | --- | --- |
| 0:00 | hook | A hundred lights in the dot of an i. One reads the sentence. The last stone changes, and it jumps |
| 0:19 | stakes | Sixty lights for a test of sixty words. 25 go out |
| 0:37 | stones | The same for everyone. What comes home is mud, and it runs down the stone |
| 1:08 | ask | A question as a ring of light. A label as a row of cuts. The product is how bright the stone gets |
| 1:36 | split | The stones tug at a hundred lights over "it". On their words 55, 10 and 29 fly to their heaps |
| 1:56 | mix | Each light carries the color of its stone home |
| 2:09 | flip | "Tired" becomes "wide". Two rounds go by, and the news runs to every stone, and 85 lights cross to the street |
| 2:35 | turn | The blue runs out of "it" and the dot goes out. Every word at once, then 144 circles, then 9,216 |
| 3:05 | end | The letters have the two colors. "So do you." |

The world is a stone circle at night. [treatment.md](treatment.md) has the mapping of the parts of attention to the parts of the picture.

## Build

```sh
uv run data/attention.py     # the numbers, from bert-base-uncased (440 MB)
node ../../node_modules/vizmatic/dist/cli.js narrated voice .
node ../../node_modules/vizmatic/dist/cli.js narrated score .
uv run sfx.py                # the effects, and their list in film.json
node ../../node_modules/vizmatic/dist/cli.js narrated build . --quality standard
```

`SOLID_DETAIL=0.67` makes the night at two thirds of the size, for a draft. A frame at 1080p takes 0.5 to 1.0 second on one core.

## Files

| File | What it is |
| --- | --- |
| `lib/night.ts` | The renderer: stones, turf, grass, mist, sky, and lights, in plain light with bloom, focus and the curve of a film. It is pixels, with no GPU |
| `lib/carve.ts` | Letters that are cut in stone: the outline of a word as a field of distances |
| `lib/stones.ts` | The stones and their meshes |
| `lib/swarm.ts`, `lib/show.ts` | The lights and their trips |
| `lib/model.ts` | The numbers, with an assertion for each number that the voice says |
| `lib/circle.ts` | What the scenes share, and the plain |
| `lib/rig.ts` | The camera |

## What is computed, and what is a picture

- Each weight, score, question and label of "it" comes from layer 7, head 11 of bert-base-uncased. The scores use the 64 numbers of the model. The eight cuts are a basis of eight directions, and their products have a correlation of 0.997 (tired) and 0.999 (wide) with the scores. A cut that is very long is drawn at 0.36 m.
- The hundred lights are the weights as whole numbers with the sum of 100. The marks [CLS], the full stop and [SEP] are one blank stone, and [SEP] has 26 of its 29 lights.
- The color that comes home is the sum of weight, value length and color of each stone. The length of a value is from the model. The color of a stone is a choice: gold for "The animal", azure for "the street", earth for the rest.
- In the turn, all 13 stones use the rows of the same head, and each of the other 143 circles uses the rows of its own head, for the sentence with "wide". A light that waits on the blank stone does not fly. Each circle after the 144 has the light of one of them: it stands for a head of a larger model.
- "it" is gold at 2:05 because what comes home is most of all the animal: 67 of 100, with the length of the values.
- On "too", the marks that disagree (6.5) take the light of the marks that agree (5.3) until none is left. The score of "too" is -1.1.
- In the "fair" scene each of the 12 other stones gets 8 lights, and 4 stay at home.
- The tug of the stones in the split scene starts from the same weights to a lower power and ends at the real ones. It is a picture of the competition. The model does not do it step by step.

## What was checked

- `vizmatic check film.ts --motion --text-size 44`: no finding.
- The check does not see the words on the stones, because they are pixels and not text.
- `narrated sync` of the draft does not match the beat turn/3, and so it fails. The transcript writes the number of that beat in digits ("9,216"). A transcript of the whole mix has each word of the script: the differences are numbers in digits, and "tire" and "hours ask" for "tired" and "ours asks".
- The loudness is -14.0 LUFS and the peak is -1.5 dB. The loudest second is "nine thousand" at 2:57, at -9.4 dB. The next one is at -12.6 dB. Until 1:36 the music is 10 to 13 dB under the voice. In the band of the voice it is 16.7 dB under on average, which is nearer than the 18 dB that the mix tool advises.
- The draft in dist/ has the night at half of the size (`SOLID_DETAIL=0.5`). It is older than four touches: a calm pull from 1:47, the way of the 29, the far letters, and the sound of frame one.
- The critic's tests of the model were run again: see sources.md.
- Stills at 1920 of each shot, and sheets of 4 to 6 frames a second of each move that changed after the first review. Nobody watched the film at full speed with sound yet.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
