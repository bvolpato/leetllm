# A Town in the Middle of the Sea

Slug `embeddings`. Lessons: word-embeddings-contextual-representations, dimensionality-reduction-embeddings, embeddings-cosine-dot-product-quantization.
The catalog title was "Every Word Has an Address". The film proves the opposite first, so the title changed.

## Logline

A machine that only ever read sentences knows roughly where cities are, and it puts Plymouth in the open Atlantic, hundreds of kilometres from any land.

## The hook

First frame: a town-name board, white paint and black letters, PLYMOUTH, standing in a long swell with nothing else in sight. The swell lifts to the lettering and drops away. First sentence: "There is a town in the middle of the Atlantic Ocean." Then the camera sinks toward the water and looks along the posts: green water, and no ground under it.

What is strange: a thing that only ever stands at the edge of a village is standing in the open sea, and it is not a joke. It is where a real machine says the word is. The viewer wants to know who put it there before any mechanism is named.

## Three worlds

1. **A galaxy of words seen from a ship** (the catalog). A star can be anywhere, so a wrong address cannot be seen. Nothing in it is checkable, and every film about vectors is already a galaxy.
2. **A sorting office of addresses**, letters with one slot for each word. The slot is exact for "one row for each word", but a slot has no distance in it, so near and far cannot be shown.
3. **A sea over the whole Earth, on a day of storm, with one slit of day under the cloud.** Chosen. Land is sand just under the surface, so the coasts are only visible where the machine is right. A name stands on a board. Water under a board means there is nothing there. The mistake is a picture, not a label.

| The idea | In the picture | Exact because |
| --- | --- | --- |
| A word | A name board on two posts | One board for each word in the vocabulary |
| Its 200 numbers | Where the board stands | `globe.py` reads the numbers with one ruler fitted on cities of one home |
| Words that keep the same company | A rope between two boards that shortens | `read.py` pulls neighbours together, window of 8 |
| Words that never meet | A board shoved away | Five random pushes for each pull |
| The real place | Sand under the water | Natural Earth, which the machine never sees |
| How wrong it is | How deep the water under the post is | Read as distance to the nearest coast |
| A name with two homes | One board, ropes to two coasts, standing where they balance | Plymouth: 1,908 km from Devon, 3,250 km from Massachusetts, 848 km from the nearest land |
| A newer machine that reads first | One board for each mention, each one towed | BERT reads 60 Devon pieces and 60 Massachusetts pieces |

Where the mapping breaks, and the repair: a word is 200 numbers, and the globe is three. The film says so once ("ask the numbers one question") and the boards rise out of a swell that keeps moving under them, never out of a grid. A board cannot stand in four kilometres of water. That is the point of the film, so the boards stand anyway, the camera shows the empty water under the post in shot 2, and the turn goes under to see that every post in the ocean ends two metres down. The map is soft: half of the cities land within 1,152 km of home, so the boards are scattered over the right shoal and never in a neat row, and the voice says it.

## Colors, light and weather

A day of storm at sea: a ceiling of cloud that ends some miles away, one bright slit of day under its edge, and single shafts of sun far off. **Pale ochre sand** is ground: a place that is really there. **Slate green, going to black** is deep water: a reading with nothing under it. The boards are grey weathered timber with black letters, the same on sand and over the deep, so the paint never tells you which it is: the water does, and so does the motion, because a board on sand is still and a board in the deep leans and turns. Sky, paint and foam are the only whites. No lamp, no night, no gold.

The weather is the arc: glassy and still while the map builds, a rising wind and chop when we tie two cities to one name, a squall that breaks over the made boards, and flat calm again when the boards wade home. The sound follows it: wind and rain, then the muffled world under the surface with one low note, then air again as the camera comes up.

## The turn

2:32, and it goes down, not up. The squall passes and the mist opens at eye level: boards to every horizon, leaning and turning in the swell, each one facing its own way. Then, on "None of these towns is there", the camera slips under the surface and the world goes muffled. Green light. From below, hundreds of posts hang down from a bright ceiling, and every post ends two metres under the water. Nothing holds them. Nothing is under them. One post is close in front of us, with the rope of its two coasts slack on it, falling away into the green on both sides. Then up, through the surface, into calm air for "home".

## What the viewer believes wrongly, and when it breaks

"It knows where Plymouth is." It breaks at 0:50, when the map comes up out of the water and is right, and then at 1:30, when the boards in the deep have the names of real cities. Second belief: "it made a mistake."  It breaks at 1:55: we make the same mistake on purpose, sixty times, and more than forty of them walk into the water.

## Shots

| # | Scene | Place, subject, and what changes | Camera | Lands on | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | `sea` | Open sea. The board PLYMOUTH; a swell climbs behind it and the board leans with it | One move: in and down to the water, then back | "Atlantic", "nothing under it" | Swell, wind, wet timber |
| 2 | `rule` | The vocabulary adrift. Two boards that keep the same company are hauled together by a rope; a third is shoved away | Low, past them, settling on the rope | "pulled a little closer", "shoved away" | Water, a rope hauled, timber knocking |
| 3 | `map` | From a small plane: a sea over the whole Earth, pale sand under it, boards in their ten waves. The sand comes up when the voice says whose coast it is | One slow forward fly, no cut | "No map ever went in", "the real coast" | Wind, far water |
| 4 | `deep` | Five names that two towns carry, standing in deep water: Cambridge, Portsmouth, Bristol, Birmingham, Plymouth | Fly past at three metres | "twenty-five" | Wind, water, a loose rope |
| 5 | `why` | One board, two ropes, both taut to two horizons. The board hangs where they balance, and leans east, then west | Close on the knot, then back along the ropes | "east", "west" | Ropes under load |
| 6 | `made` | One name on two towns. The board walks off the sand into the water in eleven steps, as the share of the sentences changes; then the others come off their own sand and pass | Follows it, backing away, rain coming in | "walk in" | Wind, rain, the board dragging |
| 7 | `turn` | The squall at eye level: boards to every horizon, each leaning its own way. Then the camera goes under, and every post ends two metres down in nothing | One move down, through the surface, and on into the dark | "None of these towns is there" | The world goes dull: a splash, one low note, silence |
| 8 | `home` | A hundred and twenty mentions of one word. They come in from the deep, and one grounds on the sand: its shadow is under it for the first time | Down and in, one move | "it can go home" | Small waves, wood on sand |

## What the film does, against this page

The hook, the map, the ropes of `why`, the walk of `made` and the crowd of the payoff are built from the data (see
README.md). The pair that walks is Nashville and Amsterdam, which is the pair that the voice names, and its walk is
the eleven steps of `data/share.py`. The last shot is one board that grounds on the sand, with the crowd behind it.

## Numbers in the film, and where they come from

All in `data/facts.json`, made by `data/globe.py` from the runs of `tokens.py`, `read.py`, `places.py`, `twins.py` and `sentence.py`. The film reads that file and asserts what it draws. Hundreds of kilometres to land (848 km to Flores by Natural Earth 50m, 826 km to Corvo), 198 million words read, 200 numbers, 1,682 cities with a median error of 1,152 km, 25 of 39 shared names in open water, more than forty of the sixty made pairs, nine mentions in ten on the right side of the ocean and one in three still at sea. `data/tracks.json` has the way of 195 words through the training, for shot 5.

## Read as an enemy

See `enemy.md`. The three places where I would scroll away, and what is in the pages against them: the mechanism at shot 4 could be a lecture, so it is 9 seconds and one rope; the middle could be a list of names, so the names are read off boards while the camera moves; the end could be a second film about context, so it is 35 seconds and uses the same board.
