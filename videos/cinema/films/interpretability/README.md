# This Card Is Wrong

A wire inside an AI rings for the Golden Gate Bridge in six languages, so somebody hangs a card on it. Then they play the wire, and the AI says: retriever, retriever, retriever. Never trust the card. Play the wire.

- Slug `interpretability`. Lesson: mechanistic-interpretability-sparse-autoencoders.
- 4 minutes 5 seconds with the end card. 30 frames a second, shutter 1/60 s.
- The pages: `treatment.md` (the world and the shots), `script.json` (the voice), `sources.md` (each claim), `enemy.md` (what I would attack), `facts-review.md` (what the fact checker found).

## The world

A tidal flat at seven in the morning: white fog, the sun behind it at the left, water like a mirror, 65,536 steel wires that come down into it, and 2,560 floats of cork. **White** is fog, sky, paper: nobody has heard it. **Vermilion** is a wire that answers (ear). **Spruce green** is what a played wire makes the machine say (voice): first as ink, then as a wood.

## What is data, and what is scenery

| On the screen | What it is |
| --- | --- |
| Where a wire stands | Its number in the dictionary: wire i is in row i // 256, at place i % 256, one meter apart, with a shift of up to 22 cm. 28004 and 31404 stand exactly in their cell. In the shots inside the rows (0:59, 1:07) the pitch is 20 cm, so that one sees thousands, and the rows run the other way: the order is the same |
| Which wires are red, and how red | The wires that ring at that word, with their strength (`data/forest.json`). "About seventy": the 74 wires of " fog". About 45 of them stand in the frame, the others beside it and behind us. When the red comes down on each is ours |
| How high each float is | The number of the state after layer 17 at that word (`data/water.json`), 105 is the end of the scale, because a few numbers are 50 times larger. 40 floats in a row, number n is in row n // 40. Float 572 has its four heights |
| The floats under a played wire, and in "the waves add up" | The decoder rows of wires 28004, 31404, 51937 and 9907 (`forest.json`), scaled to the same end. The strengths in "add up" are ours |
| The parts of the six names that turn red | The pieces where the wire rings, strong above 290, faint at 109 to 188. The Chinese name is from `data/lisbon.json`. `lib/truth.ts` stops the film when a number differs |
| The two prints of bridges, and the green names under them | The wire rings for exactly these files (283 and 327, `data/prints.json`), and the names are the model's answers to "What is the name of this bridge?" |
| The backs of the cards, the sheets in green ink | Greedy answers: `play.json`, `facts.json` (all twenty at strength 2,000). Each back is a part of the answer. The bow plays at 600, 900 and 1,000 |
| Which cards stay: two, then nine, and their green words | `facts.json`, `earRight` and `voiceRight`. The second row has the same twenty things on other wires. The eleven that go fly off with their backs empty |
| The net of floats, the dry place, where the shots stand | Scenery. The net is put where the camera is, and the space around a wire is left open for papers and for the player. The floats that rock where she walks, and the sun that comes through for the dog and at the end |
| Forest, bird, rain, dog | Scenery. They follow the words of the runs. They are not data |
| The sound of a wire | Ours. Each wire has a tone from a scale of five notes. How loud it is in a chord is data |

Rings in real water run outward. Here a wire lifts each float by its own amount, at once: a pattern, not a circle.

## Pictures that are photographs

All licenses allow changes and a public video. I read them on the page of each file on 2026-11-29. The end card shows the credits of the dog, Lisbon and the birds.

| In the film | Author and title | Source | License |
| --- | --- | --- | --- |
| The bridge, a print on the water | Ambush Commander, "Golden Gate Bridge from underneath" | https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_from_underneath.jpg | Public domain (PD-user, own work). Cut to size, colors softer |
| The dog, as a print and in the fog | Dirk Vorderstraße, "Golden Retriever Carlos" | https://commons.wikimedia.org/wiki/File:Golden_Retriever_Carlos_(10581910556).jpg | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Cut out, darkened, lit and moved |
| The bridge of Lisbon, a print | Jakub Hałun, "View of Ponte 25 de Abril from the Tagus River, 20250604 1928 9520" | https://commons.wikimedia.org/wiki/File:View_of_Ponte_25_de_Abril_from_the_Tagus_River,_20250604_1928_9520.jpg | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Smaller, not changed |
| The bird that stands | Gary Eslinger / USFWS (Mountain-Prairie), "Lesser Yellowlegs" | https://commons.wikimedia.org/wiki/File:Lesser_Yellowlegs_(13876469794).jpg | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) on Flickr (reviewed), and PD-USGov-FWS. Cut out, moved |
| The bird with its wings up | Mike Budd / USFWS (Midwest Region), "Lesser yellowlegs" | https://commons.wikimedia.org/wiki/File:Lesser_yellowlegs_(53680352845).jpg | PD-USGov-FWS, Public Domain Mark on Flickr (reviewed). Commons has it in a category of files that a person will review again. Cut out, turned around |

Fonts: Nothing You Could Do, Klee One, Bad Script and Long Cang, all with the SIL Open Font License (the last three are cut down to the letters of the film).

## How it is made

`lib/world.ts` has the fog, the wires and the floats. `lib/field.ts` is the flat with what is in it. `lib/near.ts` is the space around one wire, with the card, the bow, the felt, the peg and the pencil as parts. `lib/figure.ts` is the player, `lib/bark.ts` the bark that bursts up the bowed wire, `lib/wood.ts` the turn: each fourth wire becomes a trunk. Where a wire is out of focus, its blur is computed, so it has no noise. `sfx.py` makes the wires, the bow, the cork, the growing wood. It reads `audio/marks.json`: run `narrated marks`, then `sfx.py`, then `narrated mix`.

## Checked

`vizmatic check --motion --text-size 44`: one warning, the credit on the end card is up for 2 s. `tsc`: no error. `lib/truth.ts` holds. Music under the voice (K-weighted, over the words): card 10.3, water 11.9, wires 9.2, ear 11.6, voice 9.8, twenty 11.4, turn 11.9, end 11.4 LU. -14.2 LUFS in all, peak -1.5 dBFS. Silence before the hit: 0.8 s, and the hit is the loudest 0.4 s of the film. Borders: straight cuts, looked at.

Cost of a frame at 1920 beside `stone` (1.4 to 1.7 s with the same load, 0.88 s in the guide): near and flat 0.7 to 1.2 s, inside the rows 1.5, the player 1.5, the burst 1.7, the wood 2.8 with 13 samples (it has 11 now, not measured again).

Not checked: the voice with a recognizer, a draft or a full render of this cut. The code is about 3,000 lines with `sfx.py`, more than the 2,500 of the brief.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `assets/photo/*.webp` are the cut out photographs in a small form. `../../tools/unpack.py interpretability` makes the PNG files that the film reads.
- `data/forest.json` has four rows of weights of [Gemma Scope 2](https://huggingface.co/google/gemma-scope-2-4b-it) by Google DeepMind (the decoder rows of wires 28004, 31404, 51937 and 9907), CC BY 4.0, rounded.
- The answers in `data/` are output of a model. Names of people in them say nothing about these people.
- `data/bridges.json` has the titles, authors and licenses of photographs on Wikimedia Commons that were only shown to the model. They are not in git.
- The licenses of the fonts are in `assets/fonts`.
