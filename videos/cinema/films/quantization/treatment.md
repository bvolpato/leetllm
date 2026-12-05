# Raise Your Hand When You Hear It

Catalog title: The Same Mind in a Quarter of the Space. Lesson: model-quantization-gptq-awq-gguf

**Logline.** The voice that tells this film lies on an operating table and must keep talking, while every number in its head is forced into one of sixteen slots. It asks when they will begin. They finished before its first word.

## What surprised me

1. The narrator is a model, so it can be the patient. A machine that listens to sixteen slots writes the same words as for the whole voice in 36 of 39 beats, and so it does for another take of the whole voice. A classifier tells all 39 pairs apart. So the difference is real, and small: a machine can know, a person has nothing to compare with.
2. The size of the mistakes does not decide. I kept 81 million mistakes to the last digit and only chose their sides. By a coin, three times: perfect. All too low: a murmur without words. All too high: a crack of ten to the sixteenth and more, then the murmur. One in ten on the other side: the voice drops by half, and every word is there.
3. Four slots and the nearest one: "2-4 in the cattle of France". Now choose by the sum: one in six goes to a wrong slot, the average number is a third **further** from its mark, and the sentence is back.

## Hook

First frame: green linen in hard June light, as large as the frame, and nobody under it. It moves with each syllable, as lips move. Two masked heads lean in at the top edge, soft. "They told me to keep talking. If I stop, they have gone too deep." Then the dare: "Raise your hand when you hear it."

## Three worlds

1. **A mosaic** (better than the photograph of the catalog). No stone has the right color, the face is right, and a mason who was too light here goes too dark there. But a face that is seen is not a mind that works.
2. **A mixing desk with 81 million faders and an empty booth.** Exact: a fader is a weight, a bus is a sum. But `layernorm` owns the studio, and nothing is at stake.
3. **An operating theater, the patient awake.** Chosen. It is real: in Montreal Penfield kept patients awake and wrote of "this observer from underneath the sterile coverings". A machine can be copied, so copies can die and one story stays alive.

| Part | Thing | Exact because |
| --- | --- | --- |
| Weight | Ivory slider on a wire, zero in the middle, a hairline mark where it belongs | 81,606,357 |
| Matrix | White enamel tray on a steel table as long as a street. A row is one sum | 205, `lab.trays` |
| Sum | The wires of a row meet in one needle on a white dial, which feeds the trays behind it | Currents add. `needle.json`: a real row at a real moment |
| Rounding, scale | A steel comb: each slider jumps into the nearest slot. The furthest slider under it sets the gap | Q4_0 of llama.cpp |
| Mistake | Silk thread from slider to mark: carmine if too high, black if too low | 48 in 100 high, 49 low, 3 on the mark |
| Output | Green cloth over a loudspeaker, its ripples are the samples | `data/voice/`, `audio/` |
| A run | A copy: another table, a fresh cloth from a stack of eight | Each starts from all numbers |
| GPTQ | Four hands on one row, eyes on the needle | `purpose.py` |

Where it breaks. In copies 3 to 6 no slider is in a slot: the combs are lifted, tweezers flip it across its mark, same distance. Biases, gains and the curves of the activations (2 numbers in 1,000) hang on the wall, untouched. A row of a convolution is used at each moment again: the current changes, the sliders do not. Someone else writes the words, the sound is hers.

## The wrong beliefs

"Small mistakes live, large ones kill": breaks in the fourth copy. "Nearest is best": breaks in the eighth. "I would know": put to the test at the turn, in the ears of the viewer. All narration is the patient **after** the operation, and copy two is that patient. The film never says that the two voices are equal, and never says that nobody heard it.

## The turn

"Tell me when you begin." The first frame again. Silence. A cloud takes the leaf shadows off the tiles. The camera did not move in shot 1. Now it rises past the two heads: their hands are bare. Gloves float in a basin. The combs hang washed and dry, sixteen slots. The lids are on the trays. The dark glass of the gallery fills the frame, and the only thing in it is the reflection of the room, seen from your seat. Nobody is shown who answers. The big lamp clacks off: the hit. "It was over before my first word." The sun comes back.

## Light and color

Noon in June, hot, a plane tree over a glass roof: leaf shadows swim on white tiles, so nothing rests. The gallery behind dark glass is the black of the picture, text goes there. **White**: a number where it belongs. **Green** (linen, leaves): the voice, alive. **Carmine**: too high. Black silk is too low. No skin, no blade, no blood. Masks, backs, hands.

## Shots

| # | Place, subject | What changes | Camera, light | Word | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | The cloth | Ripples with each syllable | Locked, hard sun, leaf shadows | "talking" | Her voice, leaves, a clock |
| 2 | Through the roof, down | White round room, a green patch, 205 trays away from it | Falls through leaves | "eighty-one million" | Cicadas, then tiles |
| 3 | Gallery, from your seat | Opera glasses on a chain, the rail, the theater below. No people | From the rail | "Raise your hand" | Glass, a chain |
| 4 | The same room, 1930s | A foot under green; a masked head bends to listen | Still, low sun | "awake" | Breath |
| 5 | Eight folded cloths | One snaps open over the next table | Follows it | "copies" | Linen |
| 6 | One slider, then 32 | A comb comes down | Macro | "slider", "Press" | One click, 32 clicks |
| 7 | Copy 1, the tray of `trayForTheCombs` | One slider at 0.166, the others near 0.009: the gap is 0.021, 58 in 100 slide to zero. The cloth mumbles | From the far slider to the cloth | "far out", "zero" | `16-one-comb`, 3.3 s |
| 8 | Copy 2 | Small combs fall like hail, each with its own gap. It speaks | Along the tray | "thirty-two" | Hail of clicks, `16` |
| 9 | Threads, near, then high | White turns to the rose of dust. Each thread tosses over: it shimmers, and stays rose | Rise | "Red", "coin" | `16-coin` |
| 10 | Copies 4 and 5, two tables | Black runs from the door to the cloth, it sinks to a tremble. Carmine runs: needles slam, the cloth jumps once, tears a clip, and lies | Locked, wide | "low", "high" | `16-down`; `16-up`: a crack, then a murmur |
| 11 | One row, its needle | Red and black pull, it stays near home. All red: dragged off the dial, and the needles behind it. The eye rises: one tray of five does this, the others only lean (`trays.json`). One in ten black: the cloth moves half as far | Near, then along the table | "agreed", "one tray of five", "one in ten" | Strings, `16-up90` |
| 12 | A comb with four slots; four hands | A short dead mumble. One in, the needle moves, free ones shift, home. A new comb is cut for the next 32 from where they are now. Faster. Longer threads than ever, every needle near home | Over hands, then along | "Four", "home", "purpose" | `4`, `4-on-purpose` |
| 13 | **Turn** | As above | Rises | "over" | Nothing, the lamp, cicadas |
| 14 | Two cloths side by side | Each says its own sentence, whole, then hers. Two different ripples on the same cloth, and the eye cannot say which is which | Still | "whole", "along" | One leaf |
| 15 | A paper strip from a third table | PARIS, then all red: IFIERIFIERIFIER, as the run wrote it | Near | "Paris", "none" | A printer |
| 16 | Her threads and her cloth | Rose, alive. On "agree" all go carmine, and the cloth stops in mid ripple | In, then still | "agree" | One leaf, nothing |

The copies speak in the holds: the files of `data/voice/` as effects, peaks at the level of the narration but keep their differences. Shots 14 to 16 are 20 s.

**Poster.** The green cloth from the side, a mouth of shadow in it, one carmine thread out from under. DID YOU HEAR IT?

**How the voice is made.** Run `data/takes.py` before `vizmatic narrated voice`: it writes the takes into `audio/` under the names that the tool keeps. They are there now: 39 takes, film of 3:55. A change of the script needs `takes.py` again, or the twist is a lie. The take with four slots is brought to the loudness of the others there. Numbers: `combs.py`, `trays.py`, `lean.py`, `purpose.py`, `samecombs.py`, `needle.py`, `takes.py`, `capitals.py`, then `facts.py` (23 checks).
