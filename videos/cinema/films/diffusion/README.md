# Nobody Drew This Cat

A machine that was only taught to see through mist is shown a window that nobody has touched, and is told a lie: there was a cat here. It finds the cat. A second machine, taught with the drawings of other people, finds the same cat in the same mist.

| Scene | What happens |
| --- | --- |
| hook | A breath on a bus window, and an old drawing comes back. A new pane, and a cat comes that nobody drew |
| school | The lesson: a stranger draws, we mist the glass, it says what is behind. Number four of ten is drawn here |
| lie | New glass, only mist, and the sign says CAT |
| breath | The first guess is the mean of all cats. One go leaves a smear. Fifty breaths, and after ten it already sees this cat |
| word | The same mist under FLOWER and FISH |
| copy | With ten drawings it copies number four. The closest of 60,000 lets two thirds of our line through |
| turn | Another bus, 60,000 other cats, the same mist. The panes close over each other, and the line is the same |
| end | The hundred clearest drops. A cloud. Nobody drew it. Everybody did |

## What is data and what is scenery

Data: each place of the picture (28 x 28) has the clearness of the run, 0.17 + 0.33 x, in each frame, and it is never rescaled. A place is open when it is over 0.5, as in `facts.json`. Between two breaths the picture goes straight from one row of the run to the next. The lamps behind the glass are the guess of machine A for that window, with three moves that are ours: at 1:19 they gather from random street lights, in the school the wrong answer is drawn to the true drawing, and at 2:11 they swing from the first guess for FISH to the first guess for CAT. The strokes of number four (half A) and of the people in the other bus (half B) are the real strokes of real drawings. The line over the hundred drops is a band of light on the untouched mist (row 0): the mist does not change. The cats in other windows are real drawings (`runs.crowd`).

The two comparisons (2:38 and 3:08) have one lamp and one rule, `lampOf` in `lib/shot.ts`: where both lines are, light; our line with no match is dull green, and theirs is a thin edge of water. They differ in the panes, the camera, the music and the person.

Scenery: the drops and the rain, the mist around the 28 x 28 places, the street, the bus, the people. A puff is a faint light on the mist, because a real breath would add mist. The smooth lines are a Mitchell filter of the 28 x 28 numbers.

## Build

`uv run --script data/train.py` and the others make the numbers (see `sources.md`). `narrated voice .`, `narrated score .`, `narrated build .` of the library make the film. `poster.ts` makes the poster.

## Files

`lib/model.ts` reads and asserts the numbers. `lib/pane.ts` is the glass, the mist, the rain and the wall. `lib/lights.ts` makes the street as the lens sees it (discs), one time. `lib/bus.ts` is the window as a node. `lib/street.ts` is the inside of the bus and the other bus. `lib/watcher.ts` is the people. `lib/strangers.ts` is the fingers. `lib/last.ts` is the last shot and the hundred drops.

## Credit

Drawings: Quick, Draw! by Google, CC BY 4.0. It is on the end card and must be in the description.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `data/facts.json` (2 MB) is in git as `facts.json.xz`. Run `../../tools/unpack.py diffusion` before the film.
