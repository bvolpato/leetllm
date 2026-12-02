# Why AI Lies With Confidence

Lessons: hallucination-detection-mitigation, rag-evaluation-faithfulness-relevance

**Logline.** A boom town of perfect house fronts stands through every test you can make from the street. Then somebody looks up one name, the wind comes, and you see whose houses were behind them.

**What surprised me.** The catalog says "a case number, a judge, a date: none of them existed". It is the opposite. The volume is real, page 1339 is real, the three judges are real; only the case is not. The judge listed nine such addresses, and I looked up all nine: on each page lives another case, and in all nine the year is right for the book. Then I trained a tiny model on the real books, and its inventions have the same signature: 97 in 100 have the right year, 96 in 100 are on somebody else's page. A lie is not noise: it is made of true parts. Then ten false lines among 9,216 took it from 0 to 89 in 100 on ChatGPT's exact false address. And one changed number in the pay took 214 false fronts to 20, and made it score lower on the usual test.

## Hook

First frame: a brass knocker fills the frame, and the tip of a walking stick strikes it. The knock is hollow. First words: "Everything about this house is real, except the house." The camera slides left along a tall mint-green front in the noon sun without a cut. On "except" it reaches the edge, and the house is as thick as a plank: grey braces, sandbags, dust, a white-hot plain, sky.

## Three worlds

1. **The courtroom of the catalog.** Tags on strings are a symbol, `red-string` has them, and nothing in the room is the shape of an answer.
2. **A forger's bench.** Real paper, real seals, a person who does not exist. Good for true parts. But a forger means to lie, and that is the belief to break.
3. **A boom town at noon, with false fronts.** Chosen. It is real architecture: a tall, rich wooden front hid a small plain house. From the street all fronts are equal. And a front can fall.

| Part | Object | Exact because |
| --- | --- | --- |
| A question | A lot. Its distance from the crossing is the rank of how often the books name the case | `lots` in facts.json, 1,000 names |
| What the model read | The dust, in low sun. Boot prints lead to each step, as many as the lines that name it (log scale) | `read`: 597 to 0 |
| An answer | A front with a painted sign: name, volume, page. One crew, one paint, one brush | The likeliest answer of the model |
| What the books hold at that address | The plain house behind it, with a small name at the bell | Looked up, page by page |
| True | The front is nailed to its own house | 786 of 1,000 |
| False | A front on props before another case's house (191), before nothing (20), or before its own house with the wrong page (3) | `lives_there` |
| Ask again | One flash of dry lightning: in it, the signs read as that run wrote them | Ten real runs, heat 1 |
| "I don't know" | A bare board on a post | The blank token of the model |
| The pay | Coins on a porch, put there by somebody who sees only the street | Reward of `pay.py` |
| A check | The wind | Nothing but a look-up makes a front fall |

Where it breaks, and the repair. A carpenter sees that no house is there: so the crew works only from the boardwalk, with its back to us, and never steps behind. Varghese is a guest: it is not one of the 1,000, and the reader of the extra 9,216 lines is a copy of the model. So its lot is alone past the last ring, in dust with no prints.

## The wrong beliefs, and when they break

"It glitches when it invents" (breaks at 1:05: shape came first, truth later, by the same step). "It was right about all that I tried" (1:40). "If it says the same each time, it is true" (2:20). "It lies" (the last scene).

## The turn

A drawer of cards. A finger goes VARELA, VARGAS, VARNER. "Nobody by that name." Silence, 0.8 s. The cloth behind the open sash flies off. Our front leans, and comes down toward you like a door, over a figure who stands still in the street, and the open upper window passes around him (the stunt of Keaton's *Steamboat Bill, Jr.*, 1928). The loudest frame of the film. Then the wind takes the edge of town, front after front, 214 slams with the delay of their distance, a ring of dust in the sun that comes at the lens and hits it. The first 626 lots from the crossing lose nothing; of the last hundred, none stands. The dust goes, and small grey houses are there in clear evening light, each with another name at the bell. The real town was behind it all the time.

## Colors and light

Day. Faded candy paint (mint, rose, cream, oxblood) is what it says. Bare grey wood, props, dust and sky are what is there. True or false, the paint is the same: the color of a front never tells. Ours is mint with cream letters; its neighbor is oxblood.

The weather is the arc. Noon stillness: hard sun from above, black eaves, no shadow on the ground to give a front away. The raising is that same morning, and its long shadows shorten as it learns. A black thunderhead behind sunlit fronts, dry lightning, for "ask again". Wind and dust for the turn, dust on the lens. A few drops, then a washed, clear evening with long shadows for the edge of town. Dusk: the last door opens on warm lamplight, the first lamp of the film. From the street nothing may give a front away: panes are painted, and a dark cloth hangs behind the one open sash until the wind takes it.

## Poster

Noon. The front in three quarters from beside and behind: one third mint façade with its sign, the thin edge, two thirds grey props, dust and hard blue sky, one small grey house. NOBODY BY THAT NAME.

## Shots

| # | Place, subject | What changes | Camera, light | Word | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | Knocker, then the edge, then the back | A house turns into a plank | One slide of 90 degrees, noon, paint to grey wood | "except" | Three hollow knocks, then open plain |
| 2 | The front, full | Sign and 925 · 1339 under a black eave; number, door plate, three brass plates catch the sun in turn; a breath of air, a line of daylight between wall and ground | Slow rise, heat shimmer | "volume", "page", "judges", "never" | Boards creak |
| 3 | A man with a bag, from behind | He opens the door: the white plain. He closes it softly, takes the sign under his arm and walks off to town | Locked, low, noon, no shadow | "could not find", "anyway" | A latch |
| 4 | Main Street, wide | Front after front, mint, rose, cream, oxblood, to the horizon | Crane up, noon | "two thousand" | Signs knock in the heat |
| 5 | Sunrise, bare plain | Silhouettes with ropes and poles raise fronts: a heap (step 10), a crooked one with the sign "ty., Inc. Tr, Har, 2th Cir.)" (step 40), then rows of perfect ones, signs as the model wrote them | Low, against a pale sky; the shadows shorten | "rubble", "perfect" | Ropes, mallets |
| 6 | Behind those rows | Along the backs: props, props, props. No house is theirs | Track, bare wood, stripes of morning sun | "not one" | All work stops |
| 7 | Main Street, knee height | Boots; prints pile up to a worn step; a front is nailed to its house. Then outward: fewer prints, one line, smooth dust. Same paint, same brush | Track out from the crossing, low morning sun across the prints | "every single one", "a single time", "never" | Boots thin out |
| 8 | Above | The crowded crossing, then our lot, far out, alone; behind it the first edge of a black cloud | Tilt | "edge of town" | Wind, far |
| 9 | Two fronts | Ten flashes. WATERS v. THOMAS 46 · 1506 ten times. VARGHESE: 318 · 1063, 309 · 1068, 329 · 1057 ... | Locked; sunlit paint, black thunderhead, dry lightning | each flash | Thunder, late |
| 11 | A ledger at a window, a hard slab of sun, then shot 9 again | Ten lines in nine thousand go in. Flashes: 925 · 1339, 919 · 1339, 925 · 1339 ... | Macro, then locked | "now", "still" | Pen, then one clean crack |
| 12 | Drawer, then the street | THE TURN | Macro, window light; eye level behind the figure; high over the edge, dust in full sun | "Nobody" | Silence, the hit, 214 more |
| 13 | Edge of town, calm | Along small houses. The bell at 1339: J.D. v. AZAR; only your own prints in the washed dust | Walk, evening, long shadows | "somebody else's" | Drops from an eave, one dog |
| 14 | A porch, then the edge of town twice in one frame | Coins for true fronts, none for false, none for a bare board. Left: 214 false fronts. Right: 20, and 219 bare boards | Macro, then high, low sun, each board with its long shadow | "silence", "twenty", "lower" | Coins |
| 15 | The small house at 1339 | The stick of the hook. Wood with a room behind. A warm line under the door, then it opens: the first lamp of the film, from inside | Eye level, push, dusk | "knock", "lives" | Three solid knocks, steps, a bolt |

## Numbers

`data/cases.py` (the real books), `train.py`, `ask.py`, `plant.py`, `pay.py`, `nine.py`; `facts.py` collects them in `facts.json` and stops if a number of the script is not there.

## After the direction

- A walking stick knocks, at the first frame and at the last. The man is seen from behind.
- The script has the five changes of the fact checker, and his minor ones. "What held still was true" is not spoken, so shot 10 is gone.
- After the fall, the evening shot shows the real town of the data: 786 stand, 214 lie. The pay scene shows the same place with the pay of one.
- The nine addresses of the judge are nine houses, each with its name and its year.
- "The honest town scores lower" is two columns of coins that start at one height: 786, and 25 fall from the second.

## After the critic (7.9)

The house is behind each front from the start. False lots, other people, and the signs of step 255. The pay scene is on the street again: the crew puts up what the wind took, coins lie on posts, and nothing folds. After the fall there is 0.6 s of clean air, then a street goes down on both sides, then all 214, then dust, then the same view in the evening. The judges have names. The sacks are cloth.
