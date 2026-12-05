# Storyboard

Each time is from `timing.json` (voice af_heart, speed 1.0) and `data/labels.py`, which `data/check.py` turned into times. 1920 x 1080, sizes in px. The strip (44 px, top, from the end of the hook) and the captions do not count as words on the screen. `data/storyboard.py` writes this page.

## The place

A shaft in white chalk under a meadow, its wall is glass. Each token is one ring. Each ring has one drawer for each layer of the model. In a drawer lie the keys and the values of that token: rows of cells, warm for plus, cool for minus. The text goes down: the first token is at the rim, the newest one at the foot. The model is a plug of dark graphite with slots. It gives light when it runs. In a first pass all rings of the text stand there empty and it fills them together, layer by layer (the light goes round the shaft). After that it goes down one ring for each new token and leaves the ring behind. **In the steps its light is the only light that moves.** From script 10 on the voice says ring (one ring for one token, look 1), but never shaft or well: it says token, key, value, KV cache.

**How the round wall becomes a flat table (condition of the showrunner).** The tiny model has 8 layers, so its shaft has **eight flat sides**, one for each layer. The camera stands on the axis and looks straight at the side of layer 6: a flat wall, 6 rows, each row one token. Nothing is unrolled or bent. The chat model has 28 layers, so its shaft has 28 sides and looks round. Each side of the tiny shaft holds 16 pairs of plates for each token (16 heads). The frame shows the pair of head 1, the others go on to the left and right, dim, out of focus.

**The table, 1920 x 1080.** Rows of 118 px from y = 190, one for each token. Block with raised red letters x 60 to 330 (72 px). Key plate 360 to 860, four cells of 125 px, numbers 46 px, one decimal. Value plate 900 to 1440, four cells of 135 px, numbers 46 px, two decimals. Amber share bar 1500 to 1860 (no percent, only 96% at the rabbit bar). No score, no product. Values, scores and bars come one after the other, and what is not named is at a third of its light, so that one never reads more than one column. Numbers in `facts.json`: `worked.rows`, shown with one decimal for query, keys and scores (`key_paper`, `score_paper`), so that the sum is right on paper; the shares are the exact ones of the run (`share_shown`).

**Light.** One disc of sky. Morning on the rim (hook), a sun patch that goes down the wall (look back, keep), noon to the foot (true scale), darkness from the top (the letter), evening blue in which only glass glows (cost), next morning (recap).

**Series language.** Red raised letters are text, a dot is the space in front. Glass is the cache. Graphite with slots is the model. Amber is a share or a probability. No cobalt here: the film has no token IDs. A beam is as wide as its share.

**Both model names** stand on the screen when their model runs: `Qwen3-0.6B` in the hook, keep 3 and again 4 to 6; `TinyStories-1M` in look 2 and keep 4 to 7. No bar has a length that one can read.

**Set pieces and their new cues in script 8** (`setpieces.md` is of the director): 1 hook 0 'chapter one of Alice', hook 1 'The next'. 2 hook 3 'One letter changed'. 3 hook 4 'a memory'. 4 look 4 to 8 (look 5 the query goes to each key; look 6 the value comes back; look 7 the other queries; look 8 rabbit). 5 keep 1 ('for six', 'seven', 'eight', 'nine') and keep 2. 6 keep 4 ('then one, one, and one') and keep 5. 7 keep 6 ('2,743 tokens'). 8 keep 9 ('put in') to keep 11 ('fox'). 9 again 5 to 7 ('2,740'). 10 cost 2 ('250'). 11 is cut from the voice: the time stamp is in `under.md` only. 12 recap 0 to 2 (waits for all of them is not said any more; the last picture stays).

**Rule for the director:** at each moment the largest and brightest thing is what the sentence says. The state of a step stays until the next state is there. No label leaves earlier than its time here. If a bar runs faster than real time, say so next to it.

## The riddle (0:00.1 to 0:50.1, 100 words, 120 a minute with numbers as spoken)

### hook 0, 0:00.1 to 0:08.4

> A small AI model gets chapter one of Alice. We ask: what did the Rabbit take out of its pocket?

- **On the screen:** `Qwen3-0.6B` (44 px, 0:00.1 to 0:11.7); `the page: chapter 1, first lines` (44 px, 0:00.1 to 0:32.6); `What did the Rabbit take out of its pocket?` (60 px, 0:04.0 to 0:11.7).
- **Who does what to what:** A small AI model gets chapter one of Alice. We ask what the Rabbit took out of its pocket.
- **What moves:** MOVES: words of light lift off the printed page, fly over the grass in an arc and go into the slots of the graphite model (set piece 1; landing on 'chapter one of Alice'). NAMED BY the voice: 'A small AI model gets chapter one of Alice.' A hand in a dark sleeve puts the question strip under the pocket watch on 'We ask'. The answer line is empty. Label `Qwen3-0.6B, thinking off` (a name at the slot).
- **Camera:** Macro on the watch and the page, then a slow pull to table height.
- **Sound:** Ticks of the watch, a swarm of paper, a hum.
- **The viewer knows:** A model got a text and a question.

### hook 1, 0:08.5 to 0:15.4

> The first word comes after a long wait. The next come fast: a watch.

- **On the screen:** `a bar that grows out of the frame` (44 px, 0:08.5 to 0:32.3); `The Rabbit took out a watch` (64 px, 0:11.7 to 0:16.0).
- **Who does what to what:** The first word comes after a long wait. The next words come fast.
- **What moves:** The second hand runs; a bar of light grows on the page and runs out of the frame: a wait, no seconds. MOVES: light goes round the slots of the model during the wait. Then the red blocks of the answer leap out one after the other, each with a spark: The, ·Rabbit, ·took, ·out, ·a, ·watch. NAMED BY: 'The first word comes after a long wait. The next come fast: a watch.'
- **Camera:** Held. Only the hand, the light and the bar move.
- **Sound:** Ticks alone, long. Then a fast row of six clicks.
- **The viewer knows:** The first word is slow, the next are fast.

### hook 2, 0:15.4 to 0:21.6

> We ask again. The answer starts almost at once.

- **On the screen:** `asked again` (64 px, 0:15.8 to 0:21.9).
- **Who does what to what:** Asked again, the answer starts almost at once.
- **What moves:** The strip goes in again. MOVES: only the first red block leaps out at once; its bar is a dot (the later ones are not faster than the first time, so no second answer is shown). NAMED BY: 'We ask again. The answer starts almost at once.'
- **Camera:** Back to the slot in one move.
- **Sound:** One click, one tick.
- **The viewer knows:** The second time there is no wait.

### hook 3, 0:21.6 to 0:32.3

> One letter changed: the first letter of the chapter, Alice with a small a. The long wait comes back. Why?

- **On the screen:** `Alice > alice` (110 px, 0:24.7 to 0:32.5); `Why?` (110 px, 0:29.1 to 0:36.4).
- **Who does what to what:** One letter changed: the first letter of the chapter, Alice with a small a. The long wait comes back.
- **What moves:** MOVES: the capital A of the first word of the chapter burns away from its edge, embers rise, and a small a is written in ink (set piece 2, on 'One letter changed'): `Alice > alice` at the first word of the page. The bar grows out of the frame again. NAMED BY: 'One letter changed: the first letter of the chapter, Alice with a small a. The long wait comes back.' `Why?` stands under it. The viewer has 2 s.
- **Camera:** Macro from the slot to the top left corner of the page, in on the A.
- **Sound:** A match, a pen. Then ticks again: the theme of the mystery.
- **The viewer knows:** One letter at the top brings the wait back. Why?

### hook 4, 0:32.3 to 0:39.7

> The reason is a memory that AI models like ChatGPT use: the KV cache.

- **On the screen:** `KV CACHE` (220 px, 0:36.4 to 0:39.7); `a memory` (56 px, 0:33.2 to 0:39.7).
- **Who does what to what:** The reason is a memory that AI models like ChatGPT use. It is called the KV cache.
- **What moves:** MOVES: the camera tilts over the rim into a deep white chalk shaft whose wall is glass, ring on ring. The words of the page fly up and fall in, each becomes a ring that closes. Then the light goes round the shaft once and fills all rings together (set piece 3, on 'a memory'). NAMED BY: 'a memory that AI models like ChatGPT use: the KV cache' (the rings are the memory; they come back in keep and again as the same rings). `a memory`, then KV CACHE in letters of glass. One ring is one token.
- **Camera:** Tilt from the page to straight down.
- **Sound:** A glass ting for each ring, higher and higher; a reverse, a hit.
- **The viewer knows:** The answer has a name, and I see it fill.

### hook 5, 0:39.7 to 0:50.1

> Three questions. What does the model need for each new word? What does it keep? When can it not use what it kept?

- **On the screen:** `1 What does it need?` (64 px, 0:41.8 to 0:50.1); `2 What does it keep?` (64 px, 0:44.8 to 0:50.1); `3 When can it not use it?` (64 px, 0:46.4 to 0:50.1).
- **Who does what to what:** Three questions: what does the model need for each new word, what does it keep, when can it not use what it kept?
- **What moves:** Three lines of white chalk letters appear on the rim, one for each question, as they are said: `1 What does it need?`, `2 What does it keep?`, `3 When can it not use it?`. They become the strip at the top and stay there to the end: the question of the step is lit. Nothing else moves.
- **Camera:** Held, looking down; the sun disc slides a hand's width on the wall.
- **Sound:** Three soft stamps.
- **The viewer knows:** There are three questions, and I know the plan. Each is asked once, and only here.

## Step 1: look back (0:50.4 to 2:08.3, 156 words, 120 a minute with numbers as spoken)

### look 0, 0:50.4 to 0:56.3

> A model writes one token at a time: a word, or part of a word.

- **On the screen:** `1 What does it need?` (64 px, 0:50.4 to 0:56.3); `token = a word, or part of a word` (56 px, 0:52.8 to 0:56.6).
- **Who does what to what:** A model writes one token at a time: a word, or part of a word.
- **What moves:** The first line of the plan lights (`1 What does it need?`). Beside the large shaft stands a small one with **eight flat sides** (the tiny model has 8 layers, one side for each). Camera straight at one flat side (layer 6). At its foot lies the graphite plug, dark. MOVES: one red block at a time falls onto the ledge: ·rabbit (a word), then ·waist and coat (part of a word). NAMED BY: 'A model writes one token at a time: a word, or part of a word.'
- **Camera:** Match: the round mouth becomes the eight-sided mouth, then down to the flat wall, straight on.
- **Sound:** Block clicks.
- **The viewer knows:** A token is a word or a part of a word, and one comes at a time.

### look 1, 0:56.3 to 1:10.2

> Take a tiny model. Its text: Alice saw a rabbit. The. Each token gets a ring: six, with the period. What comes next?

- **On the screen:** `TinyStories-1M` (44 px, 0:56.9 to 1:10.2); `Alice | ·saw | ·a | ·rabbit | . | ·The` (72 px, 0:58.6 to 2:08.3); `dot = space in front` (44 px, 1:04.3 to 1:10.6); `?` (110 px, 1:06.4 to 1:59.2).
- **Who does what to what:** Our text: Alice, saw, a, rabbit, period, The (six tokens), each with a ring. What comes next?
- **What moves:** `TinyStories-1M` (a name at the model). MOVES: six red blocks land on six ledges, one below the other: Alice, ·saw, ·a, ·rabbit, ., ·The, and with each a glass ring lands on the model: one ring for one token. The period comes last of the first five and stands alone for a moment, so that one counts six. Under ·The an empty ledge with `?`. Label at the dots: `dot = space in front`. NAMED BY: 'Its text: Alice saw a rabbit. The. Each token gets a ring: six, with the period.' (the rings land before and while this is said). The viewer has 2 s at `What comes next?`.
- **Camera:** Straight on, no move.
- **Sound:** Six clicks, then rest.
- **The viewer knows:** Each token has a ring. I know what we start with: six tokens, and one empty place.

### look 2, 1:10.2 to 1:17.1

> For each token, the model makes two lists of numbers: its key and its value.

- **On the screen:** `two lists of numbers` (64 px, 1:12.0 to 1:17.1); `six keys, four numbers each (worked.rows.key_paper)` (46 px, 1:13.5 to 2:13.8); `six values, four numbers each (worked.rows.value)` (46 px, 1:14.2 to 2:13.8); `key | value` (56 px, 1:13.8 to 1:17.4).
- **Who does what to what:** For each token the model makes two lists of numbers: its key and its value.
- **What moves:** MOVES: six glass plates slide out of the chalk at each row in two places, first the keys (on 'key', `worked.rows.key_paper`), then the values (on 'value', `worked.rows.value`, two decimals): four cells each, warm for plus, cool for minus. NAMED BY: 'For each token, the model makes two lists of numbers: its key and its value.' `two lists of numbers`. The values stay at a third of their light.
- **Camera:** Straight on. In the rest, one slow move in on the rabbit row and back.
- **Sound:** Glass slides, one sound for a plate.
- **The viewer knows:** Each token has two lists of numbers, its key and its value.

### look 3, 1:17.1 to 1:23.9

> Think of the key as a label. The value is what the model takes.

- **On the screen:** `key = a label` (72 px, 1:17.8 to 1:24.2); `value = what the model takes` (60 px, 1:19.8 to 1:24.2).
- **Who does what to what:** Think of the key as a label. The value is what the model takes.
- **What moves:** MOVES: a small paper label slips over each key plate (a comparison, told as one: the label is paper with the word of the token on it). The value plate stands there as what the model takes. NAMED BY: 'Think of the key as a label. The value is what the model takes.' `key = a label`, then `value = what the model takes`. The same words come back in keep 13. (Nothing is 'behind the label' any more.)
- **Camera:** Straight on, close on one row.
- **Sound:** Paper, then glass.
- **The viewer knows:** The key is the label, the value is what the model takes.

### look 4, 1:23.9 to 1:33.5

> From the newest token, the model makes a query. Think of the query as a question: which tokens matter now?

- **On the screen:** `query = a question` (72 px, 1:26.1 to 1:34.1); `query -1.5 -1.2 -1.6 -2.2, at the newest token` (46 px, 1:26.1 to 2:02.0).
- **Who does what to what:** From the newest token, The, the model makes a query. Think of the query as a question: which tokens matter now?
- **What moves:** The plug lights at ·The, the newest token. MOVES: a plate of light comes out of ·The, the query, and stays there (it never sits at the `?`): -1.5, -1.2, -1.6, -2.2. NAMED BY: 'From the newest token, the model makes a query. Think of the query as a question: which tokens matter now?' `query = a question`.
- **Camera:** Straight on.
- **Sound:** A breath, a low tone.
- **The viewer knows:** The newest token asks: which tokens matter now?

### look 5, 1:33.5 to 1:42.9

> The query goes to each key, as light. The better the match, the brighter the key. Rabbit matches best.

- **On the screen:** `best match` (72 px, 1:39.4 to 1:43.2).
- **Who does what to what:** The query goes to each key, as light. The better the match, the brighter the key. Rabbit matches best.
- **What moves:** **The match is light, not numbers.** MOVES (set piece 4, first half): the numbers of the query and of the keys go out, the plates stay. The query is light, it goes up from ·The to each key, one after the other, and each key lights as its share (0.9, 0.6, 1.2, 96.2, 0.4, 0.7 percent). Rabbit's key burns brightest. NAMED BY: 'The query goes to each key, as light. The better the match, the brighter the key. Rabbit matches best.' No scores, no multiplication. `best match` at the rabbit key.
- **Camera:** In to the keys, then out to six rows.
- **Sound:** Six tones, then a fire at rabbit.
- **The viewer knows:** The query goes to every key, and the rabbit key shines.

### look 6, 1:42.9 to 1:52.3

> The light that comes back is almost only the value of rabbit. This query takes 96 percent from rabbit.

- **On the screen:** `this query: 96% from rabbit` (72 px, 1:47.4 to 1:52.9).
- **Who does what to what:** The light that comes back is almost only the value of rabbit. This query takes 96 percent from rabbit.
- **What moves:** MOVES (set piece 4, second half): the light of rabbit's value flows as sparks in its own colors from rabbit to ·The (the mix is almost only rabbit's value: -0.12, -0.11, 0.21, 0.08 against -0.12, -0.11, 0.22, 0.08). NAMED BY: 'The light that comes back is almost only the value of rabbit. This query takes 96 percent from rabbit.' Five hair-thin beams from the others, one broad one from rabbit. `this query: 96% from rabbit`.
- **Camera:** Straight on, a slight drop toward ·The.
- **Sound:** Beam hum, the broad one is heard.
- **The viewer knows:** The value of rabbit comes back to the newest token, and I know it is this query.

### look 7, 1:52.3 to 2:02.0

> This is one query of many. Others take from other tokens. Together they lead to the next word: rabbit.

- **On the screen:** `one query of many` (64 px, 1:52.9 to 2:02.4); `·rabbit` (110 px, 1:59.2 to 2:08.3).
- **Who does what to what:** This is one query of many. Others take from other tokens. Together they lead to the next word: rabbit.
- **What moves:** MOVES: behind this one wall, the other 127 lights ignite (true counts of 128 queries), each from its own rows, many of them to other rows than rabbit; nothing is joined yet. then all of them rush into one block and the red block ·rabbit comes out of the plug and lands on the empty ledge. NAMED BY: 'This is one query of many. Others take from other tokens. Together they lead to the next word: rabbit.' `one query of many`.
- **Camera:** A breath outward.
- **Sound:** 127 thin glass notes.
- **The viewer knows:** One query is not the whole model: others look elsewhere.

### look 8, 2:02.0 to 2:08.3

> So for each new word, the model needs all keys and values.

- **On the screen:** `it needs all keys and values` (64 px, 2:04.0 to 2:09.2).
- **Who does what to what:** For each new word, the model needs all keys and values.
- **What moves:** RESULT. MOVES: the six key plates and six value plates come together into one block of glass and stay (carry-over to keep 0). NAMED BY: 'So for each new word, the model needs all keys and values.' `it needs all keys and values`.
- **Camera:** Back one step, then close on the block of glass.
- **Sound:** One block click, then the plates ring once.
- **The viewer knows:** We have what is needed, and it is all of the keys and values.

## Step 2: keep (2:08.6 to 3:42.7, 188 words, 120 a minute with numbers as spoken)

### keep 0, 2:08.6 to 2:13.8

> We start with six tokens, each with a key and a value.

- **On the screen:** `6 tokens: each a key and a value` (64 px, 2:09.4 to 2:14.2); `2 What does it keep?` (64 px, 2:08.6 to 2:13.8).
- **Who does what to what:** We start with six tokens, each with a key and a value.
- **What moves:** The block of glass of the last shot comes down at the top of the side view (carry-over); the six rings of the small shaft show one key and one value each. MOVES: a scan light touches the six rings one after the other. NAMED BY: 'We start with six tokens, each with a key and a value.' `2 What does it keep?` is lit.
- **Camera:** Match on the glass, then the section from the side, far.
- **Sound:** Six soft ticks.
- **The viewer knows:** I know what we start with.

### keep 1, 2:13.8 to 2:20.6

> If the model keeps nothing, it makes them again: for six tokens, then seven, eight, nine.

- **On the screen:** `keeps nothing` (64 px, 2:14.8 to 2:20.6); `6 + 7 + 8 + 9 = 30` (110 px, 2:16.6 to 2:28.0).
- **Who does what to what:** If the model keeps nothing, it makes them again: six, then seven, eight, nine.
- **What moves:** MOVES (set piece 5): all rings of a pass stand there empty, the light goes round and fills all rings at that side together; after each word ALL glass shatters and falls, and the rings are built again, six, then seven, eight, nine. After each pass one red block: ·rabbit ·was ·very ·happy. NAMED BY: 'it makes them again: for six tokens, then seven, eight, nine'. The sum writes itself: 6 + 7 + 8 + 9 = 30.
- **Camera:** Side view, far.
- **Sound:** One breath of light for each pass, and one tick for each ring; each break is larger.
- **The viewer knows:** With nothing kept, the work is made again and again.

### keep 2, 2:20.6 to 2:28.0

> All that work is lost each time. Thirty keys and thirty values, for four words.

- **On the screen:** `work lost` (72 px, 2:20.9 to 2:23.4); `·rabbit ·was ·very ·happy` (60 px, 2:23.4 to 2:28.0).
- **Who does what to what:** All that work is lost each time. Thirty keys and thirty values, for four words.
- **What moves:** MOVES: after each word ALL glass shatters and falls to dust; at the fourth time the counter runs to 30. NAMED BY: 'All that work is lost each time.' The splinters stay in the light as dust. `work lost`, then `6 + 7 + 8 + 9 = 30` and the four red blocks (·rabbit ·was ·very ·happy).
- **Camera:** Held.
- **Sound:** The largest break, dust, a low note.
- **The viewer knows:** Nothing kept costs thirty.

### keep 3, 2:28.0 to 2:35.7

> Now the model keeps them, in a memory: the KV cache. K for key, V for value.

- **On the screen:** `KV cache: keys and values, kept in memory` (60 px, 2:30.4 to 2:35.9).
- **Who does what to what:** Now the model keeps them, in a memory: the KV cache.
- **What moves:** MOVES: the rings stay. The light goes over them and nothing breaks. NAMED BY: 'Now the model keeps them, in a memory: the KV cache.' K lights all keys, V lights all values, on their words. `KV cache: keys and values, kept in memory`.
- **Camera:** Slow drop along the kept rings.
- **Sound:** Glass that rings on and does not stop.
- **The viewer knows:** KV cache = keys and values that stay in memory.

### keep 4, 2:35.6 to 2:44.8

> Now: for six tokens, then one, one, and one. Nine, not thirty. And the text is the same.

- **On the screen:** `6 + 1 + 1 + 1 = 9` (110 px, 2:36.5 to 2:44.8).
- **Who does what to what:** Six, then one, one, one: nine, not thirty. The text is the same.
- **What moves:** The first pass: six rings at once. Then one ring at a time falls in and locks (set piece 6, on 'then one, one, and one'). The four red blocks fly over the four of the last pass and fit, letter on letter. `6 + 1 + 1 + 1 = 9`. NAMED BY: 'for six tokens, then one, one, and one. Nine, not thirty.'
- **Camera:** Same side view, so that 30 and 9 can be compared.
- **Sound:** Three locks, a bell.
- **The viewer knows:** Nine in place of thirty, and nothing is lost.

### keep 5, 2:44.8 to 2:50.6

> One ring falls in for each new token: one key and one value.

- **On the screen:** `one new ring: 1 key, 1 value` (64 px, 2:45.1 to 2:50.9).
- **Who does what to what:** One ring falls in for each new token: one key and one value.
- **What moves:** MOVES: a ring falls in from above and locks at the bottom, once more, slowly: it carries one key plate and one value plate. NAMED BY: 'One ring falls in for each new token: one key and one value.' `one new ring: 1 key, 1 value`.
- **Camera:** Close on the falling ring.
- **Sound:** One lock.
- **The viewer knows:** Each new token adds one ring.

### keep 6, 2:50.6 to 3:02.1

> Back to Alice: keys and values for 2,743 tokens. That was the long wait. Each later token needed one.

- **On the screen:** `Qwen3-0.6B` (44 px, 2:50.6 to 3:02.1); `2,743 tokens` (96 px, 2:52.9 to 3:02.1); `the long wait` (64 px, 2:57.0 to 3:02.1); `each later token: 1` (64 px, 2:58.6 to 3:02.4).
- **Who does what to what:** Back to Alice: 2,743 keys and values before the first word, then one each for later tokens.
- **What moves:** Match cut to the large shaft. MOVES (set piece 7, on '2,743 tokens'): the camera falls down the whole shaft, past 2,743 rings; the light goes round the shaft one time and fills all rings together; at the bottom the model, and then one ring for each token. NAMED BY: 'keys and values for 2,743 tokens. That was the long wait. Each later token needed one.' The counter is the ring that the camera passes. `the long wait`, `each later token: 1`.
- **Camera:** The camera falls with the rings, then stops with them.
- **Sound:** Air that rises, a drop, then single clicks.
- **The viewer knows:** The long wait was the keys and values of the whole text. A later token needs one.

### keep 7, 3:02.1 to 3:05.7

> Does the model really use what is stored?

- **On the screen:** `does it use what is stored?` (64 px, 3:02.3 to 3:06.1).
- **Who does what to what:** Does the model really use what is stored?
- **What moves:** The reason of the test. The large shaft: all rings stay lit: this is what is stored. MOVES: the light goes from the top to the bottom once and settles in the glass of the small shaft (the border; the KV cache comes back as a picture at the start of question three). NAMED BY: 'Does the model really use what is stored?' `does it use what is stored?`.
- **Camera:** Wide, the whole shaft, then down to the small one.
- **Sound:** One ring struck.
- **The viewer knows:** I want to know if the stored numbers are really used.

### keep 8, 3:05.7 to 3:10.3

> Or does the text decide? A test.

- **On the screen:** `A test: TinyStories-1M` (44 px, 3:08.3 to 3:35.0); `the text, or what is stored?` (72 px, 3:06.0 to 3:10.8).
- **Who does what to what:** Or does the text decide? A test.
- **What moves:** Back to the small shaft, two things side by side: the red blocks of the text, and the glass with the stored keys and values (five rows). `A test: TinyStories-1M`, `the text, or what is stored?`. MOVES: each half lights when it is named. NAMED BY: 'Or does the text decide? A test.' Cut to the bet at once, no waiting.
- **Camera:** Straight on, two halves.
- **Sound:** Music thins out.
- **The viewer knows:** I know what the test decides.

### keep 9, 3:10.3 to 3:19.4

> We change one thing. The text says rabbit. In the KV cache, we put in the key and value of fox.

- **On the screen:** `text: Alice saw a rabbit. The` (64 px, 3:12.6 to 3:27.3); `stored: fox` (64 px, 3:17.3 to 3:25.7).
- **Who does what to what:** We change one thing: the stored key and value of rabbit become those of fox. The text still says rabbit.
- **What moves:** The only thing that is changed: the key and value plates of rabbit in row 4. MOVES (set piece 8, on 'put in'): those plates freeze, crack and break; the fox plates rise from a second shaft of the same text with a fox and lock into the place. NAMED BY: 'We change one thing. The text says rabbit. In the KV cache, we put in the key and value of fox.' The text above does not change. `text: Alice saw a rabbit. The`, `stored: fox`.
- **Camera:** In on row 4.
- **Sound:** Frost, glass.
- **The viewer knows:** One thing is changed: the stored fox. The text is not.

### keep 10, 3:19.4 to 3:23.9

> Your guess: rabbit, or fox?

- **On the screen:** `rabbit, or fox?` (96 px, 3:19.7 to 3:25.1).
- **Who does what to what:** Your guess: rabbit, or fox?
- **What moves:** Nothing moves. `rabbit, or fox?`. The viewer has 2.2 s.
- **Camera:** Held.
- **Sound:** Silence.
- **The viewer knows:** I have to guess.

### keep 11, 3:23.9 to 3:27.3

> The model wrote: fox.

- **On the screen:** `·fox` (120 px, 3:25.1 to 3:27.7).
- **Who does what to what:** The model wrote fox.
- **What moves:** MOVES: the query goes up from ·The, the broad beam comes back from the fox plate, and the red block ·fox lands under the block ·rabbit. The word fox is written in light. NAMED BY: 'The model wrote: fox.'
- **Camera:** Held, then a step closer.
- **Sound:** One low block click, a hit.
- **The viewer knows:** The stored one decided.

### keep 12, 3:27.3 to 3:35.0

> With ten animals, ninety times, it always wrote the stored one. What is stored decides.

- **On the screen:** `10 animals: 90 times` (72 px, 3:27.8 to 3:32.1); `what is stored decides` (80 px, 3:32.1 to 3:35.3).
- **Who does what to what:** With ten animals, ninety times, it always wrote the stored one. What is stored decides.
- **What moves:** MOVES: ninety small pairs of blocks flip over the wall, text above, written below, all with a check. NAMED BY: 'With ten animals, ninety times, it always wrote the stored one. What is stored decides.' `10 animals: 90 times`, then `what is stored decides`.
- **Camera:** Up and back for the ninety.
- **Sound:** Ninety quick clicks as a roll, then one note.
- **The viewer knows:** The rule of the test.

### keep 13, 3:35.0 to 3:42.7

> With only the value of fox, the model writes fox. So the value is what the model takes.

- **On the screen:** `only fox's value: it writes fox` (60 px, 3:35.4 to 3:39.7); `value: what the model takes` (64 px, 3:39.1 to 3:43.0).
- **Who does what to what:** With only the value of fox, the model writes fox. So the value is what the model takes.
- **What moves:** MOVES: rabbit's own key plate is put back, only the fox value plate stays; the beam from row 4 goes to the plug and the block ·fox comes out. NAMED BY: 'With only the value of fox, the model writes fox. So the value is what the model takes.' `only fox's value: it writes fox`, then `value: what the model takes` (the words of look 3). (The key's part is known from the search of look 5; nothing about it is said here.)
- **Camera:** Straight on, close.
- **Sound:** One click, one note.
- **The viewer knows:** The value is what is taken.

## Step 3: same beginning (3:43.0 to 4:54.9, 144 words, 120 a minute with numbers as spoken)

### again 0, 3:43.0 to 3:53.2

> When can it not use the KV cache? A key and a value come from the token and all before it. Never from later ones.

- **On the screen:** `3 When can it not use it?` (64 px, 3:43.0 to 3:53.2); `a token and all before it, never later` (60 px, 3:46.0 to 3:53.2).
- **Who does what to what:** When can it not use the KV cache? A key and a value come from the token and all before it, never from later ones.
- **What moves:** The question of the step (in the same words as the strip: `3 When can it not use it?`). Strip: `3 When can it not use it?` is lit; the KV cache of the last shot stands behind it (the border: it comes with the question). MOVES: for each of the six rows in turn, thin beams come from the rows above and from itself, never from below (1, 2, 3, 4, 5, 6 beams), and the plates of that row appear; crossed-out beams come from below. NAMED BY: 'When can it not use the KV cache? A key and a value come from the token and all before it. Never from later ones.' `a token and all before it, never later`.
- **Camera:** Straight on.
- **Sound:** Six rising notes.
- **The viewer knows:** A key and a value cannot depend on what comes later.

### again 1, 3:53.2 to 4:00.0

> We change the last token. Not one number stored before it changes.

- **On the screen:** `·The > ·Her` (72 px, 3:54.1 to 4:00.3); `not one changed` (72 px, 3:55.8 to 4:00.6).
- **Who does what to what:** We change the last token. Not one number stored before it changes.
- **What moves:** ·The flips to ·Her. MOVES: a scan light runs over the five rows above, plate by plate: nothing moves. NAMED BY: 'We change the last token. Not one number stored before it changes.' `not one changed`.
- **Camera:** Straight on.
- **Sound:** The scan, and nothing. Rest.
- **The viewer knows:** A change at the end leaves the stored numbers as they are.

### again 2, 4:00.0 to 4:08.8

> We change the first token of the text: Alice becomes Anna. Now most numbers of every token change.

- **On the screen:** `Alice > Anna` (72 px, 4:02.4 to 4:08.8); `most numbers changed` (64 px, 4:04.8 to 4:09.1).
- **Who does what to what:** We change the first token, Alice to Anna. Now most numbers of every token change.
- **What moves:** Alice flips to Anna. MOVES: a wave goes down, row by row, and cells flip to new numbers. In the rabbit row: key 0.8 -2.1 -1.5 1.5 becomes 0.8 -2.1 -1.4 1.6, value -0.12 -0.11 0.22 0.08 becomes -0.12 -0.10 0.23 0.08. NAMED BY: 'Now most numbers of every token change.' `most numbers changed`.
- **Camera:** Straight on; the wave goes from top to bottom.
- **Sound:** A falling row of cracks in glass, small.
- **The viewer knows:** A change at the start changes all that come after.

### again 3, 4:08.8 to 4:17.2

> The rule: same beginning, keep. Rabbit becomes fox: from the first change on, make again.

- **On the screen:** `same beginning: keep` (80 px, 4:09.8 to 4:17.4); `from the first change on: make again` (64 px, 4:13.0 to 4:17.4); `·rabbit > ·fox` (72 px, 4:11.6 to 4:17.4).
- **Who does what to what:** Same beginning: keep. Rabbit becomes fox: from the first change on, make again.
- **What moves:** The example: ·rabbit flips to ·fox (`·rabbit > ·fox`), the rows are those of `fox` in `data/rows.json` (key 0.9 -2.2 -1.9 1.5, value -0.18 -0.12 0.15 0.12; at the shown decimals the row of the period looks the same as before, the row of ·The differs). MOVES: one bright line in the wall at the place of the change, above ·fox: above it the glass of Alice, ·saw and ·a stays lit, at and below it dark; then the rows of fox, period and ·The are made again, with their new numbers. NAMED BY: 'The rule: same beginning, keep. Rabbit becomes fox: from the first change on, make again.'
- **Camera:** Straight on.
- **Sound:** Two notes.
- **The viewer knows:** The rule with a real change: what stands before it is kept.

### again 4, 4:17.2 to 4:29.9

> Back to the chapter. The same text: all keys and values are there. Only the last token asks again, with its query. The first word comes fast.

- **On the screen:** `Qwen3-0.6B` (44 px, 4:17.2 to 4:33.6); `same text: 1 token` (72 px, 4:22.8 to 4:30.4).
- **Who does what to what:** Back to the chapter. The same text: all keys and values are there. Only the last token asks again, with its query. The first word comes fast.
- **What moves:** **Not a still (critic 2).** From the page (the same text) the camera drops to the foot of the large shaft. MOVES: the wall goes down to a fifth of its light, all 2,742 reused rings are there and unlit except the one at the disc, which is bright. Its query, the ring of light of look 4, flies up the shaft; each ring flashes as it passes and stays; it comes back, the block `The` jumps out, and the **short bar** stands under the long one. NAMED BY: 'The same text: all keys and values are there. Only the last token asks again, with its query. The first word comes fast.' `same text: 1 token`.
- **Camera:** Match from the page to the shaft, at the foot.
- **Sound:** One ring of light up and back, one block click.
- **The viewer knows:** All is kept, so only the query is made again, and the first word comes fast.

### again 5, 4:29.9 to 4:33.6

> Now a small letter A, at the start.

- **On the screen:** `Alice > alice` (140 px, 4:30.4 to 4:39.4).
- **Who does what to what:** A small letter A, at the start.
- **What moves:** **The true scale** (set piece 9). The camera turns straight up: 2,743 rings of 28 drawers, 76,804 drawers of glass, the sky is a coin of light. Far above, at the rim, a round inset of the page: A turns into a (`Alice > alice`). Silence. NAMED BY: 'Now a small letter A, at the start.' The dark has not started yet.
- **Camera:** Straight up, held.
- **Sound:** Silence 0.8 s, then one low note.
- **The viewer knows:** I see the first letter change.

### again 6, 4:33.6 to 4:39.1

> Three tokens stay: the chat program puts them before our text.

- **On the screen:** `first 3: from the chat program` (56 px, 4:33.9 to 4:39.7).
- **Who does what to what:** Three tokens stay: the chat program puts them before our text.
- **What moves:** MOVES: three rings at the very top light up brighter and stay lit: they are the tokens of the chat program, in front of our text. NAMED BY: 'Three tokens stay: the chat program puts them before our text.' `first 3: from the chat program`.
- **Camera:** Straight up, close on the top of the shaft.
- **Sound:** Three soft notes.
- **The viewer knows:** Three tokens stay, and I know who put them there.

### again 7, 4:39.1 to 4:51.0

> All the other 2,740 must be made again, from the changed letter down. You see this as darkness. The long wait again.

- **On the screen:** `2,740 of 2,743 tokens` (96 px, 4:39.8 to 4:51.3); `made again` (72 px, 4:41.8 to 4:51.0); `the long wait again` (80 px, 4:47.8 to 4:51.4).
- **Who does what to what:** All the other 2,740 must be made again, from the changed letter down. You see this as darkness. The long wait again.
- **What moves:** MOVES (set piece 9, second half): darkness starts **at** the ring of the changed letter (the fourth ring) and comes down ring by ring, like a blind, past the camera, 2,740 rings; the three above stay lit. NAMED BY: 'All the other 2,740 must be made again, from the changed letter down. You see this as darkness.' A long bar grows out of the frame again: `the long wait again`. The light in the plug then goes round the shaft again. `2,740 of 2,743 tokens`.
- **Camera:** Straight up, then the dark passes the camera; a small shake.
- **Sound:** A low drop, a wave of glass ticks that falls from far to near. Then the watch.
- **The viewer knows:** One letter cost almost the whole cache.

### again 8, 4:51.0 to 4:54.9

> What we take: same beginning, keep.

- **On the screen:** `same beginning: keep` (72 px, 4:52.0 to 4:55.2).
- **Who does what to what:** What we take: same beginning, keep.
- **What moves:** RESULT and carry-over. MOVES: the bright line of the rule comes back on the wall of the small shaft for a moment and then rises out of the frame with the light. NAMED BY: 'What we take: same beginning, keep.' `same beginning: keep`.
- **Camera:** Back to the straight wall, then up.
- **Sound:** One bell.
- **The viewer knows:** The rule goes on.

## The cost (4:55.2 to 5:34.2, 78 words, 120 a minute with numbers as spoken)

### cost 0, 4:55.2 to 5:01.5

> Keeping costs memory. Our chat has 12 kilobytes of text.

- **On the screen:** `The cost: memory` (64 px, 4:55.2 to 5:01.5); `text: 12 kB` (96 px, 4:58.3 to 5:14.0).
- **Who does what to what:** Keeping costs memory. Our chat has 12 kilobytes of text.
- **What moves:** Evening blue. MOVES: the printed page lies alone in the dark meadow, as large as a hand; then a number is stamped beside it: `text: 12 kB`. NAMED BY: 'Keeping costs memory. Our chat has 12 kilobytes of text.' One number, and a rest.
- **Camera:** Macro on the page.
- **Sound:** One soft stamp.
- **The viewer knows:** The text is small.

### cost 1, 5:01.5 to 5:13.7

> This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes.

- **On the screen:** `Qwen3-0.6B` (44 px, 5:01.5 to 5:13.7); `one token: about 57,000 numbers` (56 px, 5:04.8 to 5:14.0); `315 MB` (140 px, 5:10.2 to 5:14.1).
- **Who does what to what:** This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes.
- **What moves:** **One token, then all.** First the sheet: 57,344 parts of glass (2 x 28 layers x 1,024), the numbers of **one token**: `one token: about 57,000 numbers`. Then MOVES: the glass of the shaft grows out of the ground beside the page until it is a needle of light higher than the page is wide: all tokens of **our chat**: `315 MB` next to `text: 12 kB`. NAMED BY: 'This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes.' The model's name `Qwen3-0.6B`.
- **Camera:** Out until the shaft is a glowing needle in the ground.
- **Sound:** One ring struck.
- **The viewer knows:** The sheet is one token, the tower is all tokens of our chat.

### cost 2, 5:13.7 to 5:23.4

> Each user with a different text needs its own KV cache. At most 250 such texts fit on an 80 gigabyte chip.

- **On the screen:** `our calculation` (44 px, 5:18.2 to 5:23.4); `80 GB chip: at most 250 texts` (64 px, 5:18.0 to 5:23.8).
- **Who does what to what:** Each user with a different text needs its own KV cache. At most 250 such texts fit on an 80 gigabyte chip.
- **What moves:** MOVES (set piece 10, on '250'): a flight over the meadow at the blue hour; shafts fill with light one after the other, 250 of the same depth; at the edge a person in a coat with a page finds no place. NAMED BY: 'At most 250 such texts fit on an 80 gigabyte chip.' `80 GB chip: at most 250 texts`, `our calculation`.
- **Camera:** Flight over the meadow, then straight down.
- **Sound:** Glass lamps, a step, wind.
- **The viewer knows:** Memory limits how many users.

### cost 3, 5:23.4 to 5:31.0

> The KV cache is not learning. It is emptied later, and the model stays as it was.

- **On the screen:** `not learning` (72 px, 5:24.7 to 5:31.3); `the model: not changed` (56 px, 5:27.7 to 5:31.3).
- **Who does what to what:** The KV cache is not learning. It is emptied later, and the model stays as it was.
- **What moves:** MOVES: the glass goes out, ring by ring from the foot (it is emptied); then a scan light runs over the graphite and nothing changes: `the model: not changed`, `not learning`. NAMED BY: 'The KV cache is not learning. It is emptied later, and the model stays as it was.'
- **Camera:** Table height at the rim.
- **Sound:** Glass that fades.
- **The viewer knows:** It is working memory. Next week the model is the same.

### cost 4, 5:31.0 to 5:34.2

> Now we can answer the riddle.

- **On the screen:** `Now we can answer the riddle.` (64 px, 5:31.0 to 5:34.6).
- **Who does what to what:** Now we can answer the riddle.
- **What moves:** Hand-over. MOVES: the watch and the page of the hook slide back into the light, with the answer line empty. NAMED BY: 'Now we can answer the riddle.'
- **Camera:** Pull back to the page at the rim.
- **Sound:** Ticks of the watch.
- **The viewer knows:** The film comes back to its question.

## The answer (5:34.5 to 5:53.6, 38 words, 119 a minute with numbers as spoken)

### recap 0, 5:34.5 to 5:40.6

> A new text: all keys and values are made. The long wait.

- **On the screen:** `new text: long wait` (64 px, 5:34.5 to 5:40.6).
- **Who does what to what:** A new text: all keys and values are made. The long wait.
- **What moves:** **The three waits of the hook come back, one bar and one sentence each (critic 2).** Picture 1: all rings of the shaft are made, the light goes round, the **long bar** grows. Strip: part 1 lights. `new text: long wait`.
- **Camera:** Wide, straight on.
- **Sound:** The theme, first bar.
- **The viewer knows:** A new text: all is made, long.

### recap 1, 5:40.6 to 5:47.6

> The next word, or the same text: the KV cache kept them. The short wait.

- **On the screen:** `next word, same text: kept` (64 px, 5:40.6 to 5:47.6); `Alice > alice` (72 px, 5:46.6 to 5:50.1).
- **Who does what to what:** The next word, or the same text: the KV cache kept them. The short wait.
- **What moves:** Picture 2: the same beginning, all rings stay lit, one ring at the disc is worked on, the **short bar** (as in again 4). Strip: part 2 lights. `next word, same text: kept`. In the rest the A: `Alice > alice` (recap.a).
- **Camera:** From the section up to the page.
- **Sound:** One ring, short bar.
- **The viewer knows:** The next word and the same text: kept, short.

### recap 2, 5:47.6 to 5:53.6

> Change the beginning, and the model starts again. The long wait.

- **On the screen:** `changed beginning: long wait again` (64 px, 5:47.6 to 5:54.6); `Change the beginning, and the model starts again.` (72 px, 5:47.6 to 5:56.6).
- **Who does what to what:** Change the beginning, and the model starts again. The long wait.
- **What moves:** Picture 3: the first letter changes, darkness runs down the rings, all is made again, the **long bar** again: the three bars stand in one frame. Strip: part 3 lights. `changed beginning: long wait again`. Then **the last picture is the first one:** the watch on the page, daisies, morning, with the small a; the sentence stands under it: `Change the beginning, and the model starts again.` The second hand stops on 12. Then the end card.
- **Camera:** Macro, the same frame as 0:00.
- **Sound:** One last tick. Room.
- **The viewer knows:** I can repeat it, and the three waits have their reason.
