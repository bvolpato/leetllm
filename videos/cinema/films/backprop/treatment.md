# Who Is to Blame?

Lessons: calculus-gradients-backpropagation-optimization, training-backpropagation-gradient-descent

**Logline.** A machine with 124 million brass beads says that two plus two is one. Pull the rope of the right gong, and every bead feels its share. They move the bead that felt the most, and the machine says FOUR to everything. They nail it down, let the others move by a hair, and every sum is right.

## What surprised me

1. GPT-2 (124M) finishes "One plus one equals", up to "Six plus six equals", with "one". All six.
2. Backpropagation is not like a force that goes back through a machine. It is that force. In `data/rods.py` a machine of rods, beads and cords is pulled by its gong. Only the balance of forces is in it, and the push on each bead is its gradient. To add is a cord, and a cord pulls each bead equally. To multiply is a lever.
3. The pull for "four" lands on one bead 1.4 million times harder than on the middle one. Move only that bead, 8 mm: FOUR, six times. And it is innocent: take out its whole rod, and the answer is still ONE, six times. That rod leans the most, and the same way for each sum, so it is always the first to be blamed.
4. Nail it down, and give all others six rounds of one notch: TWO FOUR SIX EIGHT TEN TWELVE. No bead goes further than 0.06 mm. Nail down the thousand that were blamed most: the same. Choose the direction of each bead by a coin: ONE, six times, for each of 12 coins.

## The hook

First frame: a round bronze gong as large as the frame, ONE beaten into it from behind, already in its swing at us, white sun along each hammer mark. "Two plus two equals..." The hammer falls. "Three plus three equals..." The same gong. "Six plus six equals..." The same gong. Everyone on earth knows that it is wrong.

## Three worlds

1. **Gears and a red light** (the catalog). A gear ratio cannot change by a hair, a sum needs a special gear, and the red light is paint: blame has no body.
2. **A bell tower, a floor for each layer.** A pull that goes down is not one that goes back. `transformer` is a lighthouse with floors, and `kv-cache` casts bells.
3. **A ropewalk on a winter morning.** Chosen. The long shed where ropes were made (Chatham: 346 m), brick and oak, windows on both sides. The machine fills it, with one aisle. The question goes in at the door, the gongs hang on the far wall, one round gong for each word, a hammer on a rope before each. Forward is along the hall, backward is back. Ropes are made to be pulled, and a right machine is a climb of gongs.

| Part | Thing | Exact because |
| --- | --- | --- |
| Signal | A rod on an axle. Its lean (slope) is the value | All rods of an axle lean together |
| Weight | A bead. Its place, left or right of the axle: 1.0 is half a metre | 124,439,808 |
| Weight x signal | The height of the bead | place x slope |
| Sum | One cord, over pulleys and under beads, as in Kelvin's tide machine | Its end moves by the sum of the heights |
| Activation | A curved plate between a cord and the next axle | Its slope passes the pull on |
| Word | A gong. The hammer that is lifted highest falls | The largest of 50,257 scores |
| Loss | The right rope pulled, all others held back, each by its chance | 2 + 2: FOUR 0.946, ONE 0.330 |
| Gradient of a weight | What slides the bead: pull x lean. Level rod: nothing | PyTorch, `data/cord.py` |
| Gradient of a signal | Each bead is a lever: pull x place, added over all cords | The same |
| Batch | Six sums, six people at six ropes in turn, each bead adds up what it felt | Mean of six gradients |
| Step | A notch of 0.01 mm for every bead, the way that it was pulled | Sign of the gradient, the first step of Adam |
| Layers | Twelve bays, an oak arch between two | 12 |

**Where it breaks.** Real brass has friction, and the pull would die in two bays: this hall has none. Four words go up in four lanes that share their beads: we film the lane of the last word, and the numbers are of all four. In attention and normalization, beads ride on other cords: the same law, but not filmed. On the last row the lean is drawn at 1/100: one rod stands at 67 degrees, three at 34 to 45, one at 11, the rest look level.

## The turn

"Everyone else." Silence. One crack, as when a lake freezes: 123 million beads go one notch. Nobody can see 0.01 mm, but each polished bead turns its glint of the sun, so 346 metres of brass flash once, from wall to door, and all the fibre dust in the slats of light jumps. Six times, with the gongs between, and they come right one by one. Then, alone: TWO. FOUR. SIX. EIGHT. TEN. TWELVE.

**What the viewer believes.** "Find the part that is wrong and fix it." It breaks at the second FOUR.

## Light

The sun is low, white, and aslant along the hall. It comes in through one row of windows, and the snow throws it back, softer, through the frost of the other. Slats of it cross the aisle, with breath and fibre dust in them. No lamp, no night, no gold, no blue. **White sun** is the question on its way to the gongs: the rods are flat and polished, a level one shows the sun its edge, one that leans turns its face and blazes. **Ember red** is the pull on its way back, and the only red of the film. A pulled cord hums and glows, as bright as its pull, in the shade under the rods. Through the film the sun swings to the line of the hall. In the last shot it reaches the far wall.

## Shots

| # | Place and subject | What changes | Camera, light | Word | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | Gong ONE, full frame | It swings three times: front, below, along its face. Frost dust jumps off it | Near, white sun from the side | "equals" x3 | Three blows, one low note |
| 2 | Away from the gong, along its cord | Bay after bay of brass opens, rods still rock | Flies back 300 m down the aisle, low | "brass and rope" | The note dies, a forest of ticks |
| 3 | A shelf of beads, a finger | One bead moved, she listens, back. The slats sweep the floor 22 times, frost grows and melts, she is one shelf on | Near, then far: one breath in a wall of brass | "Listen", "weeks" | ONE, far off, again and again |
| 4 | The wall of gongs, a woman in a coat from behind, two ropes | Her weight goes into FOUR, ONE is wound round her arm | Low, behind her, her breath in the sun | "pull" | Rope, oak, a breath |
| 5 | A far bay, shade under the rods, frost on the brass | The first red of the film in a cord, a bead strains, its frost cracks | Macro, focus finds it | "strain" | A hum that rises |
| 6 | One rod, one bead, its cord | The rod leans, the bead goes up. The cord adds five heights and leans a rod beyond the arch: its face takes the sun | Side, then along the cord | "leans", "adds" | Wood, notes stack to a chord |
| 7 | Three rods, one real cord (bay 6, cord 2602): steep 61, slanted 21, level 0 degrees | One ember in all of it. The steep bead slides, the next a little, the level one stays | Near, still | "slide", "stays" | Brass on steel, then none |
| 8 | Two beads, near and far on a rod | The far one turns the rod back. The cord behind it starts to glow | Crane along the rod | "lever" | A groan of oak |
| 9 | The aisle | The ember runs through twelve bays, each as bright as its real pull (6 at the gongs, 13 at the door: it does not die) | Backwards, fast, stops at four oak levers: TWO PLUS TWO EQUALS | "door" | A hum that falls, and stops |
| 10 | The last row: 768 rods, one nearly upright | All embers dim to their true strength, one bead still burns. Two fingers, 8 mm. Then gong FOUR in the three frames of shot 1 | Slow push, then the gong | "This one", "Guilty" | The wrong note, three times |
| 11 | The same bead | Slid back. A nail through it into the rod | Macro, hammer, hand | "nail" | Iron |
| 12 | Six people from behind, six ropes | They pull in turn. Then nobody moves, six breaths hang in the sun | From above, then over their heads into the hall | "Everyone else." | Six ropes, 0.7 s of nothing |
| 13 | The whole hall, one point, wall to door | The flash, six times, with the gongs of each round, dust and frost fall. It goes on, faster, under "a pull, a hair" | Straight, rises to the beams | the crack | The crack, the rounds, the climb |
| 14 | A coin on oak, gong ONE six times, fast. Then the nailed bead | Its rod is dark and clean. On every other rod, beside the bead, a line of bare metal as wide as a hair. The sun lights them bay by bay, reaches the far wall, and stops on FOUR | Macro, then out from one rod to a million | "you get", "a hair" | Six dull blows. At the end one FOUR, far off |

**The score is a run.** ONE x6. The bead alone: FOUR x6. Then ONE ONE THREE FOUR FIVE SIX, ONE THREE THREE FOUR FIVE SIX, TWO THREE FOUR FOUR TEN TWELVE, TWO FOUR FOUR EIGHT TEN TWELVE, the same again, TWO FOUR SIX EIGHT TEN TWELVE. A small number is a large, low gong, so the last row climbs.

**Poster.** Gong ONE fills the frame, white sun across its hammer marks. Over it in iron: **2 + 2 =**. Small before it, from behind, a woman holds the rope of another gong.

**Numbers.** None on the screen but the words on the gongs. Each spoken number is asserted in `data/facts.py`. `data/beads.json` and `data/cord.json` have real rods, beads and pulls to draw.
