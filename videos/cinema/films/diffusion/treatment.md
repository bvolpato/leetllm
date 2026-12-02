# Nobody Drew This Cat

(catalog title: Carving Pictures Out of Static)

**Logline.** A machine that was only taught to see through mist is shown a window that nobody has touched, and is told a lie: there was a cat here. It finds the cat. A second machine, taught by other people, finds the same cat.

## Hook

First frame: cold bus glass at night, rain on its outside, a street of neon far out of focus behind it, and someone near, from behind. A breath blooms, and a child's flower is there. "Breathe on a cold window, and sometimes a stranger's drawing comes back." Everyone has seen this. Then a hand peels the film from a new pane, the pane mists over, and it happens again, with nothing to bring back.

## Three worlds

1. **A block of static and a chisel** (catalog). The statue in the stone is a cliche, a chisel only takes away, and noise has two signs. The training has no place.
2. **A desert, and a wind that blows backward.** Height of sand = pixel, exact. But a moonlit plain is close to `attention` and `descent`, and nobody has a memory of it.
3. **A fogged window in a night bus.** Chosen. Every viewer has drawn on one, the phenomenon of the hook is real (breath figures), and the picture is light that comes through mist.

## Mapping

| Part | Object | Exact because |
| --- | --- | --- |
| Picture, 784 numbers | Finger line: where the glass is clear, light comes through | clearness = 0.17 + 0.33 x, the same map in every frame, never rescaled |
| Noise | Mist: each of 28 x 28 places is wetter or clearer by a random amount | the real numbers of the run, drops inside a place are scenery |
| Training | A stranger draws, we mist the glass, it says which is mist | the real drawings and strokes, rows 0 to 9, `runs.lesson` |
| The text | The roll sign over the window: CAT, FLOWER, FISH | each drawing came with its word |
| What it believes | Lights behind the glass: one soft lamp for each place, as bright as its guess | `A_guess`. What is **on** the glass and what it **sees behind** it are two pictures |
| One step of 50 | One breath, one tick of the wiper | `A_window`, row k |
| A comparison | Two panes in one frame. Slide one over the other: light = clear x clear | `light` in facts.json |
| The second model | The pane of another bus | `B_window`, other drawings, other start, same mist |

Where it breaks. A real breath adds mist; ours only moves drops, so the bloom is faint and passes before the change. Mist is never negative; noise is, so "clear" places are part of the mist too. Real machines have millions of numbers and lean harder on the word (guidance); our run has none of that, and the film does not name it. "A third goes dark" uses the closest drawing moved and mirrored to its best place.

## Wrong beliefs

"It has to be a copy." With ten drawings it is. With sixty thousand it is not (copy). Then: "So it made the cat up, from nothing." That breaks at the turn: two machines make up the same one. The mist was never empty. I believed it was, and the run said no: in 256 of 256 windows the untouched mist is closer to the cat that comes out than to any of 60,000 real cats.

## Colors and light

Rain, a street of signs, the last bus. **Rose neon** (pink, red, coral, peach: the signs of the street, out of focus) is a line that somebody drew, or that it believes somebody drew. It always comes from behind, through clear glass. **Tube green**, the light of the tubes in the old bus, is mist, chance, and the people who look. Each line has the colors of the street behind it, and they move. No gold, no blue, no moon. People stand in the standing place at the long window, with a bar to lean on. They are backs, hands and a rim of neon.

## Shots

| # | Place, subject | What changes | Camera, light | Word | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | Glass, macro | Breath, the flower comes back | Slow push, neon drifts | "comes back" | Breath, rain, idle |
| 2 | The new pane | Film peeled off; mist; 50 breaths in 5 s; the cat with the odd ear | Straight on, still | "touched", "cat" | Peel, wiper faster and faster |
| 3 | Along the dark bus | Silhouettes, a window beside each | Track back | "noise", "draw" | Road |
| 4 | Our window, a hand | Finger draws number four (row 3) stroke by stroke; sign CAT; mist takes it, half, then nearly all | Over the shoulder | "draws", "mist" | Squeak of a finger |
| 5 | The same | Lamps behind gather to its answer for `lesson` 0.8: wrong. The true line flashes. Next | Focus through the glass and back | "wrong" | A low tick, a bell |
| 6 | The same seat, years | Real cats, flowers, fish (`runs.crowd`), other hands, the sign flips, faster | Locked | "Sixty thousand" | Hands, seasons, a blur |
| 7 | Empty bus, new pane, mist | The sign rolls: CAT | Low, wide | "lie" | Roller, one clack |
| 8 | Mist, macro | Nothing. Then the lamps behind begin to drift | Push | "looks" | Held breath |
| 9 | Our window | Lamps gather to the blur of all cats. A sleeve wipes: a grey smear is all there is | Still | "blur", "all you get" | Dull chord |
| 10 | Our window | Mist back. Ten breaths. Only drops. Then the focus goes **through** the glass: the cat, in lamps, round ear and pointed ear | Push, rack | "nothing", "this" | Ten ticks, silence, one warm note |
| 11 | Our window | Forty breaths, the lamps come up into the line | Slow pull | "wiping" | Wiper |
| 12 | Our window | The mist runs back drop for drop. Sign FLOWER. Again, FISH (two in five places of both lines are where the cat had its line) | Locked, three times one frame | "Flower", "Fish" | Roller, breath |
| 13 | Two panes | Ten drawings: number four appears, the one that we saw drawn in shot 4. Then real cats (`runs.crowd`) flicker in the right pane and stop at `closest_in_A_placed`; it slides over ours; a third of the cat goes dark | Slow orbit | "number four", "dark" | Glass in a track, a dead clunk |
| 14 | **Turn** | Other bus, other hands; its pane is set beside ours; the same mist; two cats come up together. Engine stops. 0.7 s of nothing. Slide: the lines meet, and the light of both comes through | Dead center, then still | "Breathe", "Slide" | Silence, clunk, full score |
| 15 | Untouched mist | Its hundred clearest drops light up; the line passes; 42 stay on it (by luck 20) | Near | "a little like" | 42 small notes |
| 16 | The cat, then far behind it | Rack: the lamps that shone through the cat all along are windows in the night, each with a stranger's real drawing, a hand in some | Focus travels to the far lights | "Nobody", "Everybody" | One piano note, then all |

Poster: the lit cat of the turn, and someone who looks at it. **NOBODY DREW THIS**. Credit on the end card: "Drawings: Quick, Draw! by Google, CC BY 4.0".

## What changed in the film

- Rose neon and tube green in place of amber and blue grey, for the rule of the series, and because a line then shows the street behind it.
- The people are in the picture: the one who breathes, the one who draws number four with a real finger on the real strokes, the sleeve that wipes, and the one who sees the turn.
- The closest drawing is mirrored to its best place, so its pane turns over before it slides.
- Shot 15: the drops that stay are lit drops, and the line passes. Shot 16: a breath clears our glass, and behind it is the other bus, where people draw. There is no rack to far windows.
- The face of the cat is the data: two eyes (one is a dot, one is a short stroke over a long line), a small mouth, no whiskers.
- Two lines after the fact check: "What is behind this mist? The true answer is: nothing." and "over nearly every drawing".
- After the critic: the closest drawing is shown with the gesture of the turn (two thirds rose, one third dull green, no leak). The flower is row 19. The prompt line has the same drops and the mean fish that swings to the mean cat. The two real twins stand in two windows and on our glass. The other bus is first seen only in our line, and the line goes last, as a rim of water.
