# The Machine That Guesses One Word

Lessons: transformer-architecture-end-to-end, language-modeling-next-token-prediction

**Logline.** A lighthouse can only say one word at a time. Carry its lens down the stairs, and you find that it had the second word first.

**The surprise.** Qwen3-4B-Base reads "Land along the sea is a coast. Land with sea on all sides is" and says "an". Three floors below the top it reads "island(s)" at 98%, and "an" is at 0. Take the one direction "island" out of the state of the last word: it says "a", then "peninsula". Two hundred other words taken out the same way: "an", every time. And on floor 12, in an English sentence, the word "sides" reads 包围, Chinese for surround. I expected none of these.

## The hook

First frame: the tower at night from the rocks, as tall as the frame, spray at its foot, and the beam swings over our heads. Where it meets the fog it leaves two letters of amber light: "an". One move: up the wet stone, past the lamp room, to one lit window three floors below it, and on the curved wall inside, sea green: "island", with a weak "s". Voice: "They say AI only guesses the next word. We caught it holding the one after."

## Three worlds

1. **A skyscraper with a hundred thousand windows** (the catalog). `moe` is a tower of offices, `dice` ends on a wall of windows, and an elevator has no place to look inside.
2. **The tide machine of Lord Kelvin.** One wire runs over 36 brass wheels, each adds its own movement, a pen writes the sum. True for "each floor adds", but words cannot talk, and gears belong to `backprop` and `position`.
3. **A lighthouse on a rock.** Chosen. It speaks in flashes, one word and then dark: the loop is free. And the method has the name of its object: the logit lens.

| Part | Object | Exact because |
| --- | --- | --- |
| Words, embedding | 15 oil lamps on an open iron hoop, names etched, an empty hook at the end | 15 tokens. At the ground floor the two "is" lamps have the same state, bit for bit |
| Layer | A floor. The hoop rises in the well | 36 |
| Attention, mask | Each lamp has a mirror that turns back, never ahead | Strongest look of the 32 heads, `facts.talk` |
| MLP | A ring of glass bells, one on each lamp | The same small machine for each lamp alone |
| Residual stream | The flame. What a floor finds goes into it | The state is a sum |
| Output matrix, greedy | The great lens, a facet for each of 151,669 pieces. The brightest goes out | an 86%, called 5%, a 4% |
| Logit lens | The same lens, carried down, held to a lamp: the word falls on the wall | Last norm and output matrix on the state of that floor |
| A direction taken out | Another glass on the lamp that stops one color | Projection, one lamp, floors 26 to 33. The 200 glasses on the shelf are 200 runs |
| The loop | The word comes down as a new lamp on the empty hook | Text plus "an" rides again: "island", 98% |

Where it breaks: light only adds, a floor can also take away ("island" is gone on floor 34), so a bell may put a color out. The lens is made for the top: on low floors it reads pieces, so there it throws dim, broken marks. "Islands" has 67 and "island" 32, so the six letters burn at 98 and the s at 67. The word flickers (28 yes, 29 no, 30 yes, 31 no, 32 and 33 yes), and we show it. Attention rests on the first lamp: we draw the looks inside the second sentence. The tide in shot 12 is a figure for "peninsula", the one thing that is not data: the README must say so. Chat systems keep notes for old lamps (`kv-cache`): in our run all ride again.

## What the viewer believes, and when it breaks

"It picks an, then a word that fits": breaks on floor 28. "That glow is an echo": breaks when the beam says "a".

## The turn

"From out here, you saw one word." Silence. The camera backs through the window into the night, and the whole tower lights: 36 windows, each throws what the lens reads on its floor onto the fog. Dim broken marks at the foot, a run of "called", "islands" burning green near the top, and over it one amber word. Then cause, in the same frame: the glass goes on, the windows change one after the other up the tower, the beam goes black, 0.8 s of nothing, and the fog says "a".

## Color and light

**Amber**: a word that is said. **Sea green**, the green of old thick glass: a word that is lit and not said. No moon. All light is flame, lens and beam. Wet granite, brass, iron, glass, fog. The keeper is a back, a silhouette on stairs, two hands.

## Shots

| # | Place and subject | What changes | Camera | Lands on | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | The tower, "an" in the fog; window 33 | The beam swings over; "island" inside | One move up the wall, into the window | "already lit" | Surf, lens motor, a green note |
| 2 | Tower from the rocks, beam edge on | Windows flicker up, flash, dark, a lamp comes down. Twice | Low | "then dark" | Chain, drum |
| 3 | Along the hoop | A lamp for each spoken word, then an empty hook that swings | Slow track, near | "is...", "an" | A glass note each |
| 4 | Lamp room, the lens | 150,000 facets with cut words; "an" blazes, "called" and "a" glow | Macro | "brightest" | Swell |
| 5 | The well from above, 36 rings | The keeper goes down with the lens in both arms | Straight down | "downstairs" | Iron steps |
| 6 | Ground floor, lamp "is" | "is" on the wall | Near | "is" | Flame |
| 7 | A floor, then the well from below | Mirrors turn, light crosses, bells fall; faster, 36 times | Lamp height | "talk", "alone" | Fifteen bells |
| 8 | Floor 12, "sides" | 包围 on granite. An iron shutter falls before "all": the wall reads "ward" | Push to the wall | "Chinese", "gone" | Silence, shutter |
| 9 | Floors 8, 20, 28 to 33, 35 | One lamp, one wall: rael; called; islands; flicker; burn; out; an | The floor changes, the frame holds | "Islands", "first" | Rest before "Islands" |
| 10 | The night, the whole tower | 36 windows | Back and back, then still | after "one word" | 0.7 s of nothing, the hit |
| 11 | Same frame, and the hands | The glass, the change climbs, "a" | Still | "A" | Nothing, a lower hit |
| 12 | Tower and sea | Green "island" lights and goes out. "peninsula" in fog, the sea falls on one side, a wet stone road comes up | Wide arc | "peninsula" | Water going out |
| 13 | A wall of 200 lamp glasses, hands | Glass after glass; outside: an, an, an | Along the shelf | "Horse. Bread. River." | Glass rings |
| 14 | Bare lamp; the tower from the air | "an", dark, a new lamp rises, "island". Sea on all sides | Rises | "Island", last line | One warm note, surf |

Poster: the tower from below, "an" in the fog, one green window. **ONE WORD AHEAD**.

**Numbers.** `data/tower.py`, `breadth.py`, `control.py` (the model runs), then `facts.py`: 18 checks, `facts.json`.

**Where I would scroll away.** At the lens, if it is optics: so it goes downstairs after 20 s. At talk and think: so the Chinese word is in the middle of it. At the controls: so it is a shelf of glass that rings, and not a count.
