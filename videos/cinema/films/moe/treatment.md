# Every Pipe Is Paid For

(catalog title: Only Two Lights On. Lessons: mixture-of-experts-architecture, deep-dive-deepep)

**Logline.** One word sounds in a huge organ, and everything that is silent is torn out. The chord does not change by one digit. Then the next word comes down, and it needs exactly what lies on the floor.

## What surprised me

1. `data/tear.py`: "The sun rises in the" is played. 24 of 32 experts on each of 24 floors are filled with NaN, so that a number that touches one becomes NaN. All 49,152 scores for the next word are the same bits: "east". The next word is played: east east east east, 33 times. The whole machine says "east and sets in the west."
2. `data/presses.py`: "The stream ended at the bank", "The loan ended at the bank", "The stream ended at the table". On floor 0 all three draw the same eight of 32. "The" draws eight others: none shared. "East" draws the eight of bank. Down there they sort big words from little ones.
3. I was sure that the meaning never shows. The fact checker proved me wrong: my presses came before the machine had read "loan", and my test was too small. In 16 pairs that differ in one word before, the eights tell the two banks apart in 29 of 32, on floors 6 to 11 most. In the pair of the film, floors 0 to 5 are the same and floor 6 parts.

## Hook

First frame: a wall of tin pipes from edge to edge, 1,000, in green morning light. They are the great organ: one pipe for each billion numbers of Kimi K2. In 32 of them a coral shutter stands open and dust jumps at the mouth. With each word 21 of the 32 change and 11 stay (the drone, the attention, and the rest that always works). Voice: "This machine has a trillion parts. To say one word, it uses three in a hundred." No cut to knobs before "Nobody picks them".

## Three worlds

1. **A tower of offices at night** (catalog). Two lit windows do not add up to one answer, and nobody misses a dark window.
2. **A sorting office.** Good for the queue. A letter in a chute is not mixed with another, and nothing can be torn out.
3. **A pipe organ with no player, high summer.** Chosen. It is a mixture of experts: many voices stand there, few are drawn, and you hear their sum. And a pipe can be torn out while a chord sounds.

| Part | Thing | Exact because |
| --- | --- | --- |
| Text so far | An ivory paper roll, words in dark type | What was played stays on the roll, as notes that the machine keeps (the cache) |
| A word | It passes the reader, the bellows take it | One piece of text. "Rises" is two pieces: two strokes |
| Expert | A rank: one row of tin pipes, a number on ivory | 32 on a floor. They have no names |
| Router | A comb of 32 steel levers | One linear map for each floor. Real scores |
| Top 8 | The knobs that jump out | `floor0` in facts.json |
| Weight | A shutter with a coral edge before each drawn rank | Softmax of the eight winners |
| Who speaks | Dust at the mouths in a sun shaft jumps, as high as the weight | A pipe blows at its mouth. This is real |
| Sum | The chord. It says the next word, which prints on the roll | Weighted sum, then 49,152 scores |
| Layer | A floor of the case | 24 |
| Torn out | Pipes on the stone, holes in the chest, the knobs still work | Router as before, a torn expert gives nothing (`silent`) |

The small machine is a chair organ, as real organs have one: a small case in a side bay, before the east window. All from "This one is real" is this case. The pipes of the great organ are billions, the ranks of the small one are experts: the two are never in one count.

Where it breaks: a rank has one pipe for each key, an expert is used whole. We count ranks, never pipes. A real organist draws stops for a page: ours change with each word. The words before "the" were played by the whole machine: their notes are on the roll. The trillion is Kimi K2 and is not run.

## The wrong belief, and when it breaks

"An expert is an expert in a subject": breaks on the ground floor, at table, and half comes back higher up, where the two banks part. "What is silent is useless": true, for 12 seconds, and it breaks on "east".

## The turn (locked camera, eye level, 25 seconds)

The case stands before the great east window and has hidden it. The chord holds. Rank after rank leans, falls, rings on stone, from the floors above too. Behind each gap: leaves in the sun. The hall gets brighter, greener, more beautiful with each loss, and the coral eight do not tremble. On the plaster, dark type: **49,152 scores. 0 changed.** The chord is one sound file that nobody touches. Silence. "So throw them away?" You nearly want it. "East" passes the reader. Eight other knobs jump out, and behind each there is a hole with leaves in it. A wheeze. What is left on the floors above (2.1 of 8 on average) makes a thin, wrong sound. The roll prints: east east east east, and runs out on the stone.

## Colors, light, time

A plain hall with lime trees at tall windows, high summer, from 7 in the morning to evening. **Leaf green**: where there is no machine. **Coral**: chosen for this word. Tin, birch, ivory: what is kept. No red, no gold. The sun is in the east behind the case until the last scene, then in the west on its face. Text is dark type on lime plaster or on the roll.

## Shots

| # | Place, subject | What changes | Camera, light | Word | Sound |
| --- | --- | --- | --- | --- | --- |
| 1 | The great organ, 1,000 pipes, edge to edge | 32 coral shutters and dust. Next word: 21 change, 11 stay | Slow track along tin, green shafts from the left | "three in a hundred" | Chord, shutters, chord |
| 2 | Its console from behind: an empty bench, 384 birch knobs | Eight jump out, in, eight others. No hand | Push over the bench | "nobody here" | Clack |
| 3 | The great organ from below | The other 968 stand dull in the light | Tilt, then rests | "tear it out" | Chord stops |
| 4 | The same, whole | All 1,000 at once: each shaft full of dust, the bench shakes. Then 32 | Still | "every pipe" | A wall, then 32 |
| 5 | The chair organ in its bay; its comb, macro | 32 levers thrown, eight highest trip | Walks from the great one to the small one, then along the comb | "thirty-two", "eight highest" | 32 ticks, 8 trips |
| 6 | One rank, then eight | Shutters open by weight, dust jumps at the mouths | Slow arc, sun shaft | "sum" | Eight entries |
| 7 | Ivory plates | No name, only numbers | Slides | "numbers" | Tick |
| 8 | Floor 0, 32 knobs from above, the roll beside | "The stream ended at the bank", "The loan ended at the bank", "... the table": the same eight. "the": all eight change. The sentence is read before each press | Locked, four runs of the roll | "same eight", "different" | Same clack three times, another one |
| 9 | The side of the case, two presses one behind the other (stream in front, loan behind as a shadow) | Floors 0 to 5 alike, on floor 6 two knobs differ. Then it flickers up to floor 23 | A climb of 24 floors in 4 s, stops at 6 | "begins to show" | Unison, then a second |
| 10 | The turn, part one | "East" prints. Everything silent falls | Locked | "tear out", "not by one digit" | One chord, tin on stone |
| 11 | Same frame | Nothing. Then "east", eight holes, east east east | Locked, then a push to one hole | "throw them away?", "not one" | 0.8 s of nothing, wheeze |
| 12 | Same frame, time runs back | Pipes leap up into their holes, green closes, shade | Locked | "put them back" | Reversed tin, a lock |
| 13 | Roll, knobs, case, from the side | and, sets, in, the, west: five words, five sets of eight; the sun crosses and lies on the front | Slow arc, west light | "west", "takes it apart" | A chord for each |
| 14 | Both organs, from the door | The great one redraws its 32, and again, in evening light | Still, then a slow step back | "every pipe", last line | A last new chord |

10 to 12 are one composition, and each time it has changed.

**Poster.** Eight coral ranks alone before a window of leaves, tin on the stone. **NEEDED BY THE NEXT**.

**Numbers.** Said: a trillion, three in a hundred, thirty-two, eight. Shown: 49,152 and 0. All in `data/facts.json`, with 20 checks. `film.json` still has the look "midnight": the director must change it.

**Length.** 403 words, about 3:40. The tax on favorites is cut (its run is not in this folder).

**Where I would scroll away.** At the comb, if it is a lecture: it has 20 s and moves all the time. At the four presses, if the roll cannot be read: one sentence at a time, 90 px.
