# The Dice Inside Every Answer

**The idea.** A language model never chooses a word. It gives a chance to each word, and a random number picks. Temperature says how even the chances are, top p shuts out the words that nobody would expect, and always taking the likeliest word ends in a loop. The same question has two answers because the die was thrown two times.

**The world.** The glass of your screen is a window in a table. You are under the table. On the table there are dark blue felt, a lamp, and a heavy die with light in it. It falls on the glass, you see the face that lies on the glass, and its word stays there. From the other side, your words read backwards.

| Mechanism | Object |
| --- | --- |
| Odds of the next word | The flats of the die: the solid angle of a flat is the probability |
| The random number | A ring around the die: each word has a piece that is as long as its odds. A light runs around it and stops |
| Sampling | The throw |
| Greedy | The die is set down on its largest flat |
| Temperature | A coin (cold), a die (warm), a ball (hot), all of one volume: only the faces change |
| Everything else | Stars, as near and as bright as their odds |
| Top p | The fence: the same ring. The flats and their pieces light up from the largest until they hold nine tenths. The dust is shut out, and twenty pieces fill the ring |
| One throw apart | Two screens: the first number is beside the edge between No and Yes, and each later number goes to both |

All words that can be read on the glass are real output of GPT-2. See [sources.md](sources.md).

## Build

```sh
cd data && uv run gpt2.py && uv run loop.py && uv run more.py && node shape.ts && node throws.ts && cd ..   # only when the odds change
DICE_EVENTS=$PWD/data/events.json node ../../node_modules/vizmatic/dist/cli.js film film.ts --out stills --frame 0.5 --width 480
uv run score.py
node ../../node_modules/vizmatic/dist/cli.js narrated build . --quality standard
```

The second line writes the times of everything that has a sound, and `score.py` makes `assets/score.wav` and `assets/effects.wav` from it. Run both again after a change of a scene or of the voice. `SOLID_DETAIL=0.5` makes the pictures of the dice smaller, for a draft.

## Files

- `lib/body.ts` solves the flats. `lib/die.ts` is the die at each temperature, and checks its solid angles.
- `lib/cast.ts` draws dice and a table with one ray for each pixel. `lib/table.ts` is the felt, the glass, the lamp, and the words of light. `lib/letters.ts` makes words into fields of distance.
- `lib/fly.ts` plays the throws of `data/throws.json`. `lib/line.ts` writes an answer from behind. `lib/glass.ts` is what is on your side.
- `lib/hear.ts` collects what has a sound.

## What is left out

Beam search is in the lessons and not in the film: it is another idea. Min-p, top k and the penalties stay in the article too.

## Poster

`poster.ts` draws `poster.png`: `node ../../node_modules/vizmatic/dist/cli.js film poster.ts --frame 0.3 --width 1920`.

## What was checked

- Stills at 1920 of each shot, and sheets of 5 or 6 frames a second of the throws, the edge, the page, and the wall.
- `vizmatic check film.ts --motion --text-size 44`: no error. The warnings are words that go out of the frame on purpose (the dive into the glass) and words of the page that fills by itself (they are up for less than half a second, and nobody has to read each of them).
- The length is 3:28, with 387 spoken words. A frame at 1920 by 1080 takes 1.2 seconds of one core (from below) to 2 seconds (over the table).
- Sound: the bed is 10.6 LU under the voice (median of 400 ms blocks with voice), and the loudest tenth of a second is the fall of the die at the turn. Speech recognition of the mix hears every word but "Sushi", which it writes "So she".
- The numbers on the screen against `data/`. The build stops when a solid angle, the count of the fence, or the counts of the thousand differ.

## What was not checked

- Nobody listened to the mix. The levels, the gaps under the voice and the peaks were measured.
- The mirror of the light: a real cut letter reads backwards where its light falls. Here the letters on the metal, on the glass and in the print all read the right way round from your side, and backwards from the other side.


## Render

The throws are fast, and the kit now makes films of 30 frames a second, so ask for 60: `film film.ts --backend cpu --fps 60 --quality standard --dither --audio narration.wav`. The kit needs a build of Vizmatic with `sceneFade: 'cut'` (209 or later). Five frames of this film with that build and with the older one are the same, pixel by pixel. The movie in `dist/` is from before the last changes of the picture and of the sound.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
