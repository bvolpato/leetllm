# Walking Downhill in the Dark

One idea: training is a walk downhill on a mountain that nobody can see, with the slope under the boots as the only sense. Lesson: `optimization-algorithms-adam-schedulers`.

## The world is the mechanism

| In the film | In the model |
| --- | --- |
| The place where the hiker stands | The numbers of the model |
| The height | The loss: 4.2 m for each unit |
| The slope under the boots | The gradient |
| The length of a step | The learning rate |
| The ravine | The steepest direction and an ordinary one |
| The lantern that rolls | Momentum |
| The two lines of light at the boots | The step in each of the two directions |
| The hollow | The lowest point of the plane |
| 4,321 lanterns | All numbers of the model |
| A slope that changes with each three sentences | The slope of a batch |
| Steps that get shorter | The schedule |
| Lines of light through places of equal height | Places of equal loss |

The land near the hiker is the loss of a language model with 4,321 numbers, which learns 48 sentences. It is cut along two directions through a point of the training. Each run in the film follows the true gradient of the model along these two directions. On the ways that are walked, the drawn land is at most 0.3 m from the loss, because stones and wind make it a little rough. `lib/land.ts` stops the build if the land before that roughness is more than 0.5 m plus 3 percent from a run. Away from the ways, noise makes rocks, ledges and gullies of it. Past the walls, the far mountains start from other planes of the same model, with ridges on top: they are scenery.

The place of each lantern in the turn is random. How far it is on its own way down is the real training: it is as far from the floor as its number is from its last value. The floor of the hollow sinks as the loss sinks along the two directions of the plane.

## Files

| File | What it is |
| --- | --- |
| `data/make.py` | Trains the model, cuts the plane, runs each method, and writes `land.ts` and `runs.ts`. `--land` makes the land again |
| `lib/night.c` | The renderer: a height field with rock and snow, solids, one lamp with soft shadows, a moon or a sun, and fog that both light. C, compiled to WebAssembly by `lib/build.sh` |
| `lib/night.ts` | The renderer as a node of the stage |
| `lib/figure.ts`, `lib/hiker.ts` | The hiker: a body, clothes, and how it walks, kneels and leaps on the land |
| `lib/land.ts`, `lib/rocks.ts`, `lib/lantern.ts`, `lib/lanterns.ts`, `lib/roll.ts` | The land, the stones, the lantern, all lanterns, the lantern as a ball |
| `sfx.py` | Boots, stones, the rolling lantern and the wind |
| `score.json` | The plan of the score |

## Build

```sh
uv run data/make.py --land        # only after a change of the model
lib/build.sh                      # only after a change of night.c
V="node ../../node_modules/vizmatic/dist/cli.js"
$V narrated voice . && $V narrated score .
cp assets/score.wav assets/composed.wav && uv run sfx.py
$V narrated build . --draft
```

`NIGHT_SIZE=0.4` draws at 0.4 of the size, for a look at motion. `sfx.py` puts the wind into `assets/score.wav`, so the score step calls that file the author's music and leaves it. After a new voice or a new `score.json`, remove `assets/score.wav` and run the three commands again.

A picture takes 0.5 to 1.4 seconds on one core at 1920 by 1080 (Apple M5 Max with other load), so a film at 60 frames a second takes about four hours in one process. Each frame can be made on its own, so pieces with `--range` can run side by side: 13 moments, drawn alone and after other moments in four orders, have the same pixels. The review copy in `dist/` was made with `NIGHT_SIZE=0.5`, in pieces.

## Checked

- `vizmatic check film.ts --motion --text-size 44`: no finding.
- `data/make.py` and the scenes assert the numbers and the words of the film. A reviewer made the model again with other code and found the same runs.
- The transcript of each take: the differences are numbers in digits, and a missing "a" in stakes/0.
- The hiker has 52,436 triangles. On the slope, the hips of the hiker stay between 0.75 and 0.86 m over the snow, and no knee is lower than 0.41 m.

## The review copy

`dist/descent-review3.mp4` is the third cut, from before the last changes of the hollow and of the light maps. It is spliced from 13 pieces of 17 seconds, all from the last sources, that were rendered with `--range`, `--backend cpu` and `NIGHT_SIZE=0.5`. A build in one piece stopped at 50 percent with "The GPU rendering context was lost". The copy has 13,258 frames, no black frame, -14.2 LUFS and a true peak of -1.4 dBFS (its sound has 256 kbit/s: at 192 the encoder goes over 0). It is spliced, so it has no record of a build, and `vizmatic narrated sync` and `probe` refuse it. Its sound was tested in two other ways. The matching function of `sync.py` finds 37 of 37 beats within 2 seconds. A comparison of each take with the sound of the movie, sample by sample, finds all 37 takes at a lag of 0, with a match of 0.69 or more. The first cut had two beats that the transcript missed. `pronounce` gives "Chat Gee-Pee-Tee", and the bell after "Apple" is behind the word.

## What is computed

- The two pushes in the hollow: a ball that rolls on the loss, with 5/7 of the pull of the earth and a drag of 0.5 for each second. The drag is a choice. The stone goes out 0.8 m, and is back after 1.73 and 1.68 seconds. `scenes/turn.ts` asserts the two times, and `sfx.py` has the same ones. The film shows no push along the floor. There the stone does not return in a time that a film can show: the table of heights has steps of 16 mm and is too coarse for it, and a reviewer found with the exact loss that it rests 0.35 m ahead.
- The guesses of the slope have their true directions: 9 m of light for a slope of 1.
- The steps on the words "long steps" are steps 122 to 129 of the fixed run, 0.5 to 0.9 m.
- The lanterns of the turn are on the land that is drawn: 0 of 4,321 are under it. In the second cut, 128 were.

## The hit of the turn

The voice ends at the last word of "Light a lantern for each of them". The first picture over the fog is 2.5 seconds later, which is four beats, and it is on the beat. `HIT` in `scenes/turn.ts` and in `sfx.py` are one number. `sfx.py` moves the great section of the score there, with silence before it.

## Not checked

- No person has watched the film with sound.
- No full picture at 1920 by 1080 and 60 frames a second was made. Stills and sheets were.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
