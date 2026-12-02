# Why AI Lies With Confidence

The idea: a language model builds the front of an address. Whether a house is behind it is another question, and only a look answers it. The world is a boom town of wooden false fronts, in one day: sunrise, noon, a thunderhead, wind, a clear evening, dusk. Faded paint is what the model says. Bare grey wood, dust and sky are what is there. The first lamp of the film is the last light.

## What is data and what is scenery

- The town of 1,000 lots (`lots` in `data/facts.json`) is in the wide shots after the wind and in the pay scene. The place of a lot is the rank of how often the books name the case. 786 stand, 214 fall, and 219 lots are empty when a false one costs a point.
- Each number on a sign that can be read is a number that the model wrote (`frontFor`, `lotOf`), and the flashes are the runs in the order of the run.
- The paint of a front is random. The shape of a far front, the rows of `farStreet`, the water towers, the smoke and the boot prints are scenery. The prints show more or fewer lines, and not a count.
- The 375 fronts of the first reading are 329 with the form of an address and 46 crooked ones. The five near ones have the answers of step 255 (`first_signs`), and one of them is Sears v. Roberts.
- A grey house stands behind each front whose page has another case, from the first shot on. Lots with no tenant (Blevins v. Aksut, for example) have none, and the lists stop when a lot has no other house. Behind the 375, 95 in 100 of the well-formed ones have a house, as in the run.
- The street of "filings like it" has twelve false lots. The nine people are not the man of the hook.
- In the fall, all 214 are in the picture (`look.ts` counts them). In the pay scene, the two halves are the 214 places with the pay of 0 and of 1: 214 fronts, and 20 fronts and bare boards. 25 of the 219 bare boards of the run were true lots, and they are not in this view, which has the 214 only.
- "A guess can win": sixteen lots in a row of the data that the books name one time. One is true.
- The nine houses of the judge are `nine.json`: the name of who lives there, the address and the year. Where two cases share a page, the house has the case that the opinion names, or the first of them.
- The card drawer stands for the index of the court, and the ledger for the reading. The coins stand for the score.

## Build

`node ../../node_modules/vizmatic/dist/cli.js narrated build . --draft`. The data: `cases.py`, `train.py`, `ask.py`, `plant.py`, `pay.py`, `nine.py`, then `facts.py`. The scenes stop when a number of the script is not in `facts.json`.

## Checked

`check film.ts --motion --text-size 44` on this cut (2026-11-29): 0 errors, 0 warnings, 0 findings in 13 moments and 6,637 frames over 221.2 s. Letters on signs are solids, so this check does not see them. Sheets of each scene, and dense sheets of the hook, the flashes, the fall and the end.

The sound: -14.2 LUFS, and a true peak of -1.6 dBFS in `narration.wav` and -1.5 dBFS as AAC at 320 kbit/s. The front that falls (2:22.5 to 2:22.9) has the loudest 0.4 s, 0.3 LU over the blow on the last streets. The music is 10.1 LU under the voice (median).

The close shot of the hands on the rope is gone: the hands of `figure3d` look like plastic at full size. The wide shot holds.

## Fonts

Holtwood One SC and Alfa Slab One, SIL Open Font License 1.1, in `fonts/`.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- Data: the metadata of the Federal Reporter, Third Series, from the [Caselaw Access Project](https://static.case.law/f3d/).
- **`sign` in `data/facts.json` is output of a model. Do not cite it.** The same holds for `says` and `again` in `data/town.json` and for `says` in `data/train.json`: a model wrote these citations and names, many are false, and the cases and parties beside them are real.
