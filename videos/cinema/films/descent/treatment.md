# Walking Downhill in the Dark

## Logline

An AI walks down a mountain that nobody has ever seen, at night, in fog, and it only ever feels the slope under its boots.

## Hook

First frame: a hooded hiker in the dark, near, with a lantern. Then the crag: the fog glows around the lantern and is black one step further. A stone leaves the lip under the boot and falls. No sound comes back.
First sentence: "ChatGPT was found at the bottom of a mountain that nobody has ever seen."
Strange: a known product, a mountain, and nobody who saw it.

## Three worlds

1. **A mountain at night, in fog, with a lantern** (the catalog). Height is error, the place is the numbers, the slope under the boots is the gradient.
2. A submarine that drops to the floor of a trench with only a depth gauge. It can not show two directions at once, and a submarine does not feel a slope. It breaks at the ravine.
3. A blind piano tuner with 4,321 keys. Good for many directions, but nothing goes down, so momentum and the ravine break.

Chosen: 1. The land is real: it is the loss of a tiny language model (4,321 numbers, 48 sentences) on a plane of two of its directions. So the mapping is exact:

| Idea | In the world | Where it is exact |
| --- | --- | --- |
| The numbers of the model | The place where you stand | A point of the plane is a model. The film asks it to finish "the sky is". |
| How wrong the model is | Your height | 4.2 m for each unit of loss |
| The gradient | The slope under the boots | A stone rolls along it |
| The learning rate | The length of a step | Each leap is a real step of gradient descent |
| Conditioning | A ravine: steep walls, a floor that is almost flat | The steepest direction of the model, and an ordinary one |
| Momentum | A heavy round lantern that rolls | The real run, beta 0.9 |
| Adam | Two blades of light on the snow: the step of each direction | The real run |
| A minimum of two directions | A hollow: the stone stays | The minimum of the plane |
| All directions | A lantern for each number: 4,321 lanterns | The real training from the hollow, loss 1.86 to 0.71 |
| A schedule | The steps get shorter near the end | Cosine |

Where it breaks, and the repair: a mountain has two directions, and a model has billions. That is not a defect of the film. It is the turn.

## The turn

The hiker sits in a hollow. Each way is up. The stone stays. Stuck, with a model that says "the sky is warm". Silence. Then: "But you have only tried two directions." A second lantern lights in the fog, then ten, then the camera rises over the fog, and thousands of lanterns burn to the horizon, one for each number of the model. The ground under the hollow sinks, and the stone rolls.

## What the viewer believes first, and when it breaks

- "Take bigger steps and you are home sooner." It breaks at the leap: you land higher, where it is steeper, so the next leap is longer.
- "A hollow is the end." It breaks at the turn.

## Shots

| # | Place | Subject | What changes | Camera | Light | Lands on | Sound |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Crag over a drop | The hiker and the lantern | A stone slips and falls | Low, slow push | Lantern, fog glow, cold rim of the moon | "mountain" | Wind, stone, silence |
| 2 | Same, behind the shoulder | The edge of the light | Fog, three metres of rock, nothing | Slides to the side | Lantern only | "feel the ground" | Boot on grit |
| 3 | The mountain from the air | One point of light on a dark giant | The fog tears, the moon shows the mass | Pull back and up | Moon | "a real one" | Low brass |
| 4 | The sky over the ridge | The words "The sky is apple" | The word comes | Holds | Moon | "apple" | One wrong bell |
| 5 | Snow at the boots | Boots and a stone | The stone is put down, it rolls | Close, at the ground | Lantern | "rolls" | Stone |
| 6 | Slope | The hiker goes down | Step, feel, step | Beside, tracks | Lantern, footprints | "Step" | Boots on the beat |
| 7 | Over the valley | A leap | Flies over, lands higher, again | Wide, follows | Moon, lantern with a trail | "higher" | Whoosh, blow |
| 8 | The slope | The sky turns, the hiker creeps | Star trails, the moon crosses | Locked | Moon that moves | "night goes by" | Clock |
| 9 | The ravine | The hiker jumps wall to wall | Cross, cross, cross | In the ravine, then straight up | Lantern on both walls | "cross" | Boots |
| 10 | The ravine from above | The zigzag | The way in light | Straight down | The way glows | "hundred metres" | Rest |
| 11 | The ravine | The lantern rolls | The swings die, the speed grows | Chases it | Cage bars whirl on the walls | "let go" | Rolling iron |
| 12 | The ravine | Blades of light | Long one shrinks, short one grows | Over the shoulder, then follows | Lantern | "short", "long" | Two notes |
| 13 | The hollow | The stone stays | Nothing | Circles, slows, stops | Lantern | "stuck" | Silence |
| 14 | Over the fog | 4,321 lanterns | They light in a ring that grows | Rises | Moon, sea of fog, lanterns | "a lantern for each" | The drop |
| 15 | The hollow | The stone | The ground tilts, it rolls | Close | Lantern and all the others | "still a way" | Stone |
| 16 | The valley | The hiker walks, shorter and shorter | Steps shrink, night becomes dawn | Beside | Dawn | "shorter" | Boots, slower |
| 17 | The valley in the morning | "The sky is blue" | The sky is blue | Rises | Sun | "blue" | The right bell |

## Numbers

All come from `data/make.py`, which trains the model, cuts the plane, and runs each method. `lib/model.ts` asserts them before the film draws.

## Where an enemy would scroll away, and the fix

- The stakes could be a lecture. Fix: the sentence "the sky is apple" makes wrong funny, and each scene asks it again.
- Three methods in a row could be a list. Fix: one ravine, one start, three ways through it, each 8 seconds, each with another picture: zigzag, roll, stride.
- The schedule after the turn could be a fall. Fix: it is the arrival. The steps get shorter, the night ends.

## What changed after the treatment

- The scale is 4.2 m for each unit of loss, because 8 m made walls that no one walks on.
- The word on the ridge is "apple". The scenes ravine and roll are one, because a script has seven scenes at most.
- Bending of the boots to each direction became two lines of light at the boots: the step of each direction, at the length of the real run.

## After the critic

- "This mountain is real" and "how high you stand" are on the ridge and over the ravine, where the land is the loss. Lines of equal height show it.
- The hollow is a closed line of equal height, and the stone is pushed against the two walls and comes back.
- The schedule needs slopes that are guesses. One sentence says so, and one picture has a blue run that does not rest and a gold one that does.
- The last step is on the slope of the first stone, in the sun. The stone rolls again.
