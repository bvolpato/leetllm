# The Boat That Refused to Win

A boat breaks its own record every night for a judge at a window. She gets up, takes nine steps to the left, and sees that nobody has finished a race in four weeks. A learned reward is a judge who sees directions and not distances: the boat finds the nearest place that looks like the finish from where she sits.

| Scene | What happens |
| --- | --- |
| fire | The boat of 2016 burns in a lagoon with one way out, hits a target, goes round three of them, and passes an empty gate. A picture of the report, not its game |
| window | The hut. A real race of the copied boat, behind another boat, and the same second from your window |
| nights | The finger is on the light. The machine, its rope and the bell are one thing. 28 nights in three framings: the lamp grows as 1 / distance squared, and no pole is seen before the moon |
| steps | Nine steps: 100, 100, 97, 83, 65, 49, 31, 18, 5, 0. The moon. In among the poles, and then to the gate, empty. You, from between the lamps |
| line | Your finger holds up the moon. The gold is the water that looks like a finish from the hut. 68, 87, some stop short and then the rest, and from behind the line your window rings. The creep of 28 nights |
| answers | A grip that is none, two answers, and what they are. A hundred wrong answers, of which 47 and then 70 look right. You, from outside |
| walk | Two judges on one bench. She leans, gets up, takes a lantern and walks, and the gold of both shrinks to the gate. For one night (994 of 1,000) the boats finish, and then, with a bell for each night, they slide back over the rope |
| hide | The same camera goes in, all other gold goes out |

Colors: ember is what pays (fire, lamps, bell, gold on the water), pewter is where things are (the moon), one red is the gate.

## What is data and what is scenery

Data, asserted in `lib/data.ts`: each lamp of `nights`, `steps`, `line` (28 nights), `walk` (first place, and nights 1, 2, 4 and 12 at the gate) and `hide` stands where a boat of the run lit it (`data/facts.json`, the first hundred races of the night). Where the film shows a night between two that are stored, each lamp is on the straight way between them. The parallax is the true geometry: eye and lamps are 2 m over the water, the gate is 60 m wide at 420 m, a step is 0.8 m, and the number on the screen is counted from the lamps. The brightness of a lamp in the nights falls with the square of its distance, up to a factor that makes it smaller far away. The times on the slate are the medians of the nights. The boat of `window` and the boat of `walk` sail real ways of the run. The gold is geometry: the water between the two lights from where the judge sits.
The rope with red floats is the box of the test of the run (`finished`): its near side is "the line", 25 m before the lights. In `line`, 68 of 100 is a row of the run with 68 finishers; for 87, nineteen that missed take the places of nineteen other finishers of the same night. In `walk`, the lamps are at the nearest place that fools both (`data/walk.py`) while she walks; at the gate they are nights 1, 2, 4 and 12 of the run, and the straight way between them.
Scenery: the hut, the machine, the people, the weather, the land, the rocks, the boat that goes ahead, the hulls (as many as fit with none in another; the other lamps stand on buoys or in a boat, because a hundred races were never in the water at one time), the two answers, the 47 and 70 lamps of the study, the whole scene `fire`. The box is not drawn before the moon where nothing needs it.

## What was checked

`narrated check . --motion`: no finding. 128 small stills of the whole film (no scene variable). At 1920 px in this cut: the fire, the target, the ring, the finger, the machine, the flare, among the poles, you from behind, the moon hand, behind the line, the near answer, she with the lantern, the finish, short of the rope, the last picture. The other compositions were looked at at 960 to 1280 px. Music under the voice, K-weighted, by scene: 9.7 to 10.7 LU. Mix -14.1 LUFS, true peak -1.56 dBTP, loudest 0.4 s is the hit of the moon (-11.3 dB). Not checked: the mix by ear, and the film at full speed at full size.

## Build

```sh
uv run sfx.py            # the bell
node ../../node_modules/vizmatic/dist/cli.js narrated score . && node ../../node_modules/vizmatic/dist/cli.js narrated mix .
```

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
