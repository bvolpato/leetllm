# Tokens: what an AI model reads

An AI model does not read letters. Text is cut into tokens, each token gets a number, and only the numbers go in. How the cut works, who makes the tokens, and why you should care.

The first of the clear films, and the bar for all others. It replaces [tokenization](../tokenization) and uses nothing of its words, its picture or its order. 5:00 with the end card, 664 spoken words, 41 beats in 9 scenes.

The script is locked: it came after four cold readers, a fact checker, and panels on the animatic and on the drafts (Clear 8 to 8.5, 6 of 6 for each viewer).

| File | What it is |
| --- | --- |
| `script.json`, `timing.json` | The words, and the measured voice (Kokoro af_heart, speed 1.0) |
| `storyboard.md` | For each beat: the sentence, the screen with its times, who does what to what, what moves, what the viewer knows, the light |
| `treatment.md` | The idea, the parts, the place, the colors, the sound |
| `quiz-self.md` | The six questions of the panel and the questions of the readers against the film |
| `sources.md`, `facts-review.md` | Each claim and its run or its source, the limits, and what the fact checker found |
| `data/tokens.py` | The real tokenizer: sentence, IDs, vocabulary, joins, languages, and the vocabularies of GPT-4 and GPT-4o |
| `data/spell.py` | The spelling test (CPU, float32, one question at a time, 10 to 20 minutes) |
| `data/tiny.py` | Byte pair encoding on the five words |
| `data/shan.py` | Two small vocabularies that differ in one page. Not in the film: the reason to say "likely" |
| `data/labels.py`, `data/check.py`, `data/storyboard.py` | The labels of the film with their words, the checks (`uv run data/check.py` must say `errors: 0`), and the program that writes `storyboard.md` |

## How it is built

One state (`state(t)` in `lib/state.ts`) drives two views: the solid GPU film (default) and the flat animatic (`VIEW=flat`). All times come from the words of the locked voice. If a beat does not say a cue phrase, the film stops.

| File | What it is |
| --- | --- |
| `film.ts` | The film: for each scene the world, the strip, and the sound marks |
| `lib/state.ts`, `state1.ts`, `state2.ts`, `state3.ts` | What is on the table at each time |
| `lib/times.ts`, `lib/data.ts` | The cues, and the numbers from `data/` with their checks |
| `lib/flash.ts` | The check that nothing flashes: the film stops when a thing lives for less than four frames of 30 a second, or is gone for less than four frames |
| `lib/pack.ts`, `lib/world.ts`, `lib/porcelain.ts` | The solid view: the things as data, the light, the camera, and the leaves |
| `lib/animatic.ts` | The flat view, and the strip of both views |
| `lib/sound.ts` | The sound marks. `film.json` gives each mark its sound |
| `score.json` | The music: 104 beats a minute, D major, a stop of 0.6 s before `200 right` |
| `scenes/poster.ts` | The poster: the last picture, with the title |

`V` is `node ../../node_modules/vizmatic/dist/cli.js`:

1. Run `VIZMATIC_NARRATION_DEVICE=cpu V narrated voice .`, then `V narrated marks .`, `V narrated score .`, and `V narrated mix .`.
2. Run `V check film.ts --motion --text-size 44`, and the same command with `VIEW=flat`.
3. Run `V film scenes/poster.ts --frame 0.5 --width 1920` for the poster.
4. Run `../../tools/render.py tokens --draft`, or `--final`.

## Measured

- Mix: -14.2 LUFS, peak -1.5 dBFS. The voice is at -19.0 LUFS, and the music is 10.0 LU under it (9.3 to 11.1 by part, and 12.1 LU in recap 2). The hit of `200 right` is the loudest moment. Before it the mix falls to -74 dB.
- `check --motion`, solid view: no findings. The solid view draws its text in the shader, so the text rules see only the strip and the labels on the picture.
- `check --motion --text-size 44`, flat view: no errors, 365 warnings. They are texts that leave the picture in a camera move, rows that pass in the list, and letters that lie on their blocks.
- Draw time at 1920 by 1080: 0.5 to 0.7 s for each frame of the heavy moments.
- 136 words a minute with the rests, and no scene over 149. Each beat with a new idea has a rest of 0.7 s or more. Each label stands for 2 s or more and has 44 px or more (the two whole articles in care 1 are pictures, 30 px).

## Decisions

- The training row in number 4 and out 0 has the real IDs of the English article, as an example.
- The words of the page in bpe 11 are a picture, not the counted text. The page of words and the shelf of care 0 are pictures, and not data.
- care 2 shows no list of the vocabulary. The eight pieces have token IDs and no letters, because the tokens are parts of letters.
- out 3: the line of tokens is a drawing of one way to learn a spelling. It is not a text of which we know that the model read it.
- The scenes of the model (number 3 to out 4) are dark, and the model lights the table.

## Not checked

- Nobody heard the voice, the music or the effects with ears. Each take was transcribed: all words are there, and "berry" and "ferry" are heard as "Barry" and "fairy", which is the American sound of the same words.
- A larger model was not run. The line about larger models has three sources.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- Text: article 1 of the Universal Declaration of Human Rights, from UDHR in Unicode (`data/udhr.json`).
- Fonts: Bricolage Grotesque (`lib/fonts`), and the outlines of the Shan text in Noto Sans Myanmar (`data/rows.json`, license in `data/OFL-notosansmyanmar.txt`), both SIL Open Font License 1.1.
