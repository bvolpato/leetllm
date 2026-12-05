# This Card Is Wrong

(catalog title: Opening the Black Box) Lesson: mechanistic-interpretability-sparse-autoencoders

**Logline.** One wire inside an AI rings for the Golden Gate Bridge in six languages, even for a photograph. So somebody hangs a card on it. Then they play it, and the AI says: retriever, retriever, retriever.

## What surprised me

I went to find the bridge wire of the famous 2024 demo in an open model (Gemma 3 4B, with the dictionary of Google). Of 65,536 wires, three rang for all six languages and for none of twelve other texts. The loudest also rang for three photographs of the bridge, and not for Brooklyn or London. I believed it. Then I played it: "I am a highly advanced open-based retriever retriever retriever". It is the wire for gold (and yellow, and silver), and all six names have gold in them. A fact checker then found that it rings for a photograph of the red bridge of Lisbon too. (The best of 348,160 neurons jumps hardest at "default gateway". It hears gate.)

Then the other side. A wire that I found by what it says, not by what it answers to: "I'm a large spruce, a product of Google."

## The hook

First frame, high key: a paper card on a taut steel wire, white fog, still water. Pencil: **The Golden Gate Bridge**. The wire shivers, vermilion, and the card turns on its thread. Voice: "This card is wrong." The film attacks its own label in four words. "Six languages. It rang every time. Then we played it." We cut before we hear it.

## Three worlds

1. **A prism and a dial** (the catalog). In `transformer` one color of a light is stopped. And a prism gives each color a place. An idea has no place, it is a pattern over all the numbers.
2. **An open grand piano.** Sing into it and it sings back: ear and voice in one string. But it is a room, and nothing can grow in it.
3. **A tidal flat in white morning fog, with sixty-five thousand wires.** Chosen. Waves on water add, and physics has the same word for it as the engineers: superposition. A wire can listen and can be played. And wires in fog want to become a wood.

| Part | Thing | Exact because |
| --- | --- | --- |
| State at one word | The water at one moment: 2,560 cork floats, up or down, still between words | The state after layer 17. `forest.json` |
| One number | One float | 572 is the best of 2,560 for the bridge, downward (`float.json`). At one word (`words.json`): Bridge -113, market -81, code -80, fog +70 |
| Superposition | The patterns of about 70 wires added on the floats, 65,536 patterns over 2,560 floats | state = sum of strength x pattern, 5.9% is left over |
| Sparse autoencoder | 65,536 wires, 256 rows of 256. Wire i is in row i // 256: near wires ring often, far ones rarely | The order of the dictionary. Which wires ring, and how hard, is data for every word |
| Threshold | A felt damper. It lifts only if the pull is strong enough | JumpReLU: each wire has its own threshold |
| Training the dictionary | Pegs turn by themselves. Two orders: give back every wave, let only a few ring at a time | Reconstruction and sparsity |
| Encoder row, decoder row | Ear: the foot in the water. Voice: the wave that the wire makes | Two different patterns, at angles of 42 to 55 degrees for our four (`earAgainstVoice`) |
| A label | A card, pencil | Written by us |
| Clamp on a wire | A bow. Harder is louder | state + (c - ring) x decoder row, all else is kept |
| What it says | The back of the card, in green | Greedy text, strengths in `play.json` |

**Where it breaks.** Rings in real water run outward. Here a wire lifts each float by its own amount, at once, and then it is still: a pattern, not a circle (shot 9 shows it). The pitch of a wire is our choice. A real wire hears what it can play. Ours has two patterns, and that is the film. Forest, bird and rain are scenery that follows the words of the run. The README says all three.

## What the viewer believes, and when it breaks

"If it rings for the bridge each time, and not for others, it is the bridge." The clue is on screen for 12 seconds: six names. It breaks at the second "Harder". Then "One bad card" breaks at two of twenty.

## The turn

"We chose this one by its voice. It has no card." 0.8 s of nothing: even the water. The bow on wire 31404. Bark runs up the wire from the water, then up the next one and the next, to the edge of the fog. Wires are trunks. Needles close over us, light falls in shafts for the first time, the water is green. The card writes: *I'm a large spruce, a product of Google.* One move: the camera tilts up the trunk with the tone, on one note, and the fog above it opens. Not a rise over a field. Then a second wire, and a wading bird lands in the shallow water, its legs two more wires. A third, and it rains.

## Color and light

**White**: fog, sky, water, paper. Nobody has heard it. **Vermilion**: a wire that answers (ear). **Spruce green**: what a played wire makes the machine say (voice): the ink, then the trees. Steel and felt are grey. Seven in the morning, sun behind the fog at the left: each wire has a bright and a dark side, figures are dark against it. No lamp, no night, no gold. Type is dark on white.

## Shots

| # | Subject | What changes | Camera, light | Word | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | The card | Shivers, turns half | Macro, sun from the left | "wrong", "played" | Wire hum, paper, cut |
| 2 | The flat, floats to the fog | A word falls as a drop, all floats take their heights, still | Low over the water | "floats" | Drop, then 2,560 small knocks |
| 3 | Float 572, a cork | Four words fall: Bridge, it sinks 113. Market, 81. A line of code, 80. Fog: it jumps to +70 | At the water line | "Down", "Up" | Cork, water |
| 4 | Wires come down out of the fog into the water | Slack, then pegs turn, they tighten | Between them, forward | "Two orders" | Steel, ratchets |
| 5 | The wood, 256 rows | "Golden" falls: 54 wires turn vermilion, each a tone | Slow turn | "seventy" | Felt, a soft chord |
| 6 | Wire 28004, then the six names | Each language its real chord at the word that rings. Eleven wires are in all six: ten low ones that ring for nearly anything, and ours. Others: the wood rings, this wire hangs dead | Locked, six times | each name | Six chords, one note over them |
| 7 | A photograph on the water | It drifts to the foot of the wire: vermilion. Brooklyn in its own colors: nothing. Never show or say "only": Lisbon rings | High, down | "It rang" | Paper on water |
| 8 | A hand ties the card | Pencil | Near, over the shoulder | "you" | Thread, graphite |
| 9 | Figure from behind, bow on the wire | The floats go to the pattern of the wire, out to the fog | From behind, dark on white | "steering" | First bowed tone |
| 10 | The back of the card | Three answers, three pressures. On the third the pen cannot stop | Macro, then rack to the fog | "Harder" | Bow scratches, splashing far off |
| 11 | The fog | A dog, dark, runs at us through the water, shakes, takes the card, is gone. A tennis ball stays | Still, low | after "Harder" | Paws, water, one bark |
| 12 | The six names on the water | Each piece turns vermilion as strongly as the wire rings there: Golden, Golden and a faint Gate, the same, デン and a faint ゴール, Золотые, 金 | Straight down, drift | "gold" | The one note, six times |
| 13 | A row of twenty cards | Wind turns them. Wine: *a Speyside single malt Scotch whisky*. Door: *You, David! You, David!* Most: scribble. Two are right | Track along the row | "Two", "nine" | Twenty papers |
| 14 | **Turn.** Wire 31404 | The wood | Tilt up the trunk | silence | Nothing, then the hit |
| 15 | Bird; rain | *I'm a small, temporary visitor ... just arrived on the world ...* / in full: *I'm like a digital version of being stuck inside and watching the world outside* | Low; through rain | "Another" | Wings; rain |
| 16 | The bow lifts | All green drains to white, steel, still water: *I'm Gemma, a large language model* | Slow pull | "gone" | The damper: felt |
| 17 | Hands, a blank card | She lets it go on the wind and puts the bow to the wire | Near | last line | One tone |

The dog is a silhouette in fog, never near and sharp. If it fails: paws, rings, the card torn off, the ball.

**Poster.** The card in white fog, pencil "The Golden Gate Bridge", one vermilion wire. **THIS CARD IS WRONG**.

**Numbers.** `data/name.py`, `photo.py`, `play.py`, `forty.py`, `float.py`, `words.py`, `forest.py` with `wires.py`, then `facts.py` asserts each number: `facts.json`.

**Where I would scroll away.** At the floats, if it is a lecture: so one of them moves. At the two orders: pegs turn by themselves, 10 s. At the statistics: a row of cards in the wind, and "You, David!".
