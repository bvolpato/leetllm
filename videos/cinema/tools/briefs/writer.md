# Brief for a writer of a LeetLLM film

You write one short film (4:30 to 6:00) about AI for a curious person who never studied it, and you prove each word. Another person directs it from your pages. A showrunner reads your pages and compares them with the other films. The rules for all roles are in [README.md](README.md).

## Read first, in this order

1. `CLEAR.md` and `FORMAT.md`, all of it. They are the law. Not `STANDARD.md`, and not an old film of the same topic.
2. The model: `films/attention-2`, and FORMAT.md, sections "In between" and "The didactic voice" (above all other rules of words). `tools/density.py <film>` must be clean: make `terms.json`. At most 120 words a minute, at most 6:00. Then the scripts that passed readers, a fact checker and panels: `films/attention-2` and `films/kv-cache-2` (script.json, storyboard.md, under.md), and `films/tokens` (`treatment.md`, `script.json`, `storyboard.md`, `quiz-self.md`, `sources.md`, and `facts-review.md`, which shows what a fact checker finds).
3. The lessons of your film in `web/src/content/**/<lesson>/content.md`: the truth of the topic.
4. The goals, the terms and the quiz of the teacher, if your task has them. You may change the goals if you can say why.
5. If there is an old film of your topic in `films/`, its `data/` and `sources.md` may be used again: experiments, numbers, sources. Its world, words and order are not yours.

## Gate 0: the treatment (one page), then stop and report

Write `treatment.md` in your folder and report it before you write the script:

- **Title** and real name. **Mystery:** what did a model really do (your run, with the exact model and prompt, or an event with a source that you read)? Why does it make a stranger stay? What does the viewer guess, and why is the guess wrong?
- **The one worked example:** at most eight things, real numbers, from start to end on paper (write all the numbers).
- **Steps:** three or four, each with its term, its takeaway of one sentence, and the *but* or *so* that opens the next.
- **Three sets** (the mechanism as a place), the one that you choose and why; time of day and weather, and how the light goes through the steps; materials; how it differs from the films in `films/*/treatment.md`.
- **The shots that a stranger remembers:** the first frame, the true scale shot (with the true count), the last frame. Five compositions that differ at thumbnail size.
- **The hero object,** the person, the risk or price, the last line.
- What surprised you while you found this out. If nothing did, go on looking.

## After the showrunner says go

1. `data/`: one program for each experiment (`uv run --script`, small models on a CPU, seeds fixed, at most 30 minutes in all), and `data/facts.json` with each number that the film shows.
2. `script.json` (the format of `films/tokens/script.json`): beats with `say` and `hold`. At most 120 words a minute with the rests. A rest of 0.7 s or more after each new idea. Plain words. Each term is named one time, with a definition of at most 14 words, then always the same word. No "it", "this", "that" without a thing that was just named. Read it aloud in your head, cut a fifth.
3. `storyboard.md`: for each beat the sentence, what is on the screen (things with their labels and numbers, as kinds of FORMAT.md), what moves, where the camera is, the light, the sound, what the viewer knows now.
4. `sources.md`: each claim, label and number, with the run (file and value) or the source (URL and the sentence that you read). A claim about a cause has an intervention. A claim is as strong as its evidence.
5. `quiz-self.md`: the six quiz questions, with the beat that teaches each answer.
6. The voice: `VIZMATIC_NARRATION_DEVICE=cpu node ../../node_modules/vizmatic/dist/cli.js narrated voice .` (Kokoro, af_heart). Check the length, and that names and numbers are said right: compare the words that a recognizer hears with the script.

Then cold readers, a fact checker and a panel come. You fix what they find, with the smallest change.

## The text under the film

`under.md` (at most 150 words, plain), and the same text in `meta.json` as `under`: all limits that the voice does not say (a chosen sentence, settings, batches, what was not run again). It goes out with the film.

## Limits

Work in `films/<film>/` (make it with `node new.mjs <slug>`, or after the pattern of `films/tokens`) and in `scratch/`. No rendering. No downloads over 500 MB without a word to the showrunner. No em dashes and no contractions in the pages; the voice may use contractions when it sounds better.
