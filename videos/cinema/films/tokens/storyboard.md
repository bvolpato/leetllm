# Storyboard

Each time is from `timing.json` (voice af_heart, speed 1.0) and from `data/labels.py`, which `data/check.py` turned into times. 1920 x 1080. Sizes are the height of the type in px. The strip `text > tokens > token IDs > model` (44 px, at the top, from 0:24) and the captions are not counted as words on the screen. `data/storyboard.py` writes this page.

**Colors.** White porcelain, pale plaster, daylight. **Strawberry red** is text: letters that a person reads. **Cobalt blue** is a token ID: what the model gets and gives. Graphite is what is neither: the model, the counts, the questions. Nothing else has a color.

**A token** is a block with raised red letters on its face, upright, read from left to right. The face leans back by 12 degrees. Its front edge is a band of a third of its height, white until the token has a token ID, then blue with white numerals. Face and edge can be read in one shot. A red dot at the left of the face is the space. EACH picture of strawberry as one token has this dot: without the space before it, strawberry is three tokens, and viewers will try it. In the labels `·` is this dot. Width follows the letters, height is always the same.

**Rule for the director:** at each moment the largest thing is what the sentence says. The state of a step stays until the next state is there. No label may leave earlier than its time here.

## Hook (0:00.1 to 0:26.7, 57 words, 129 a minute)

### hook 0, 0:00.1 to 0:10.9

> A small AI model spelled strawberry like this: strewnterry. Its thinking mode was off, so it answered right away. It had one example.

- **On the screen:** `Qwen3-0.6B` (44 px, 0:00.0 to 0:12.6); `thinking mode off` (44 px, 0:05.2 to 0:12.6); `S-T-R-E-W-N-T-E-R-R-Y` (120 px, 0:00.0 to 0:14.8); `Spell this word: strawberry` (72 px, 0:01.6 to 0:14.8); `one example` (44 px, 0:08.6 to 0:14.8); `Spell this word: heavy` (48 px, 0:08.6 to 0:14.8); `H-E-A-V-Y` (48 px, 0:08.9 to 0:14.8).
- **Who does what to what:** A small AI model spelled strawberry wrong. Its thinking mode was off. So it answered right away. It had one example.
- **What moves:** Frame one is in motion: eleven letter blocks fall into a row, S, T, R, E, W, N, T, E, R, R, Y, the last one lands on `strewnterry`. The row is the largest thing, with the name `Qwen3-0.6B`. On `spelled` the question comes over it: `Spell this word: strawberry`. On `thinking mode` the label `thinking mode off` stands at the name. On `It had` the rest of the real chat comes, small, with the tag `one example`: `Spell this word: heavy`, and then its answer `H-E-A-V-Y`. In hook 1, on `AI models`, the letters of strawberry stand over the row in pale grey, so that one sees with no sound that the answer is wrong.
- **The viewer knows:** A small AI model spelled a simple word wrong, letter by letter.
- **Beautiful because:** Low morning light from the left, long soft shadows on white plaster. The wrong answer has two thirds of the width of the frame.

### hook 1, 0:10.9 to 0:19.4

> Why? AI models like ChatGPT do not read letter by letter. They read tokens.

- **On the screen:** `S-T-R-A-W-B-E-R-R-Y` (64 px, 0:12.6 to 0:14.9); `letter by letter` (72 px, 0:15.2 to 0:19.4); `TOKENS` (220 px, 0:17.5 to 0:21.9).
- **Who does what to what:** AI models (ChatGPT is one) read tokens. They do not read letter by letter.
- **What moves:** On `do not read` the chat and the eleven letter blocks lose their color and sink flat into the table. `letter by letter` stands over them and is struck through on `They`. On `tokens` TOKENS rises out of the table as porcelain letters, 220 px, with a soft thud. There is no strawberry block in this picture: the red dot is not explained yet.
- **The viewer knows:** The topic is tokens. It is the reason for the wrong spelling.
- **Beautiful because:** The light opens on `tokens`: the first full view of the bright studio.

### hook 2, 0:19.4 to 0:26.7

> What are tokens, who makes them, and why can the same text need eleven times as many in another language?

- **On the screen:** `1 What are tokens?` (72 px, 0:19.6 to 0:27.0); `2 Who makes them?` (72 px, 0:20.6 to 0:27.0); `3 Why 11 times as many?` (72 px, 0:21.9 to 0:27.0).
- **Who does what to what:** The film asks three questions.
- **What moves:** In one breath, 6.6 s. Each question comes on its first word, as a line of raised graphite letters on the table: 1 What are tokens?, 2 Who makes them?, 3 Why 11 times as many? On `eleven times` a row of 33 small blocks and a wall of 376 stand for a moment in the depth, out of focus.
- **The viewer knows:** The film has three parts. The third one promises a number.
- **Beautiful because:** Three lines in perspective, like three steps to the window.

## Question 1, step 1: cut (0:27.0 to 0:52.1, 56 words, 134 a minute)

### cut 0, 0:27.0 to 0:30.8

> Take this sentence: The kangaroo ate a strawberry.

- **On the screen:** `1 What are tokens?` (72 px, 0:27.0 to 0:33.0); `The kangaroo ate a strawberry.` (96 px, 0:28.4 to 0:35.1).
- **Who does what to what:** The film takes one sentence. It stays with us.
- **What moves:** Question 1 stays from the hook. The thin strip `text > tokens > token IDs > model` draws itself along the top, and `text` is lit red. On `The kangaroo` the sentence arrives as one long, uncut porcelain bar with raised red letters.
- **The viewer knows:** This is the sentence of the film. It is text.
- **Beautiful because:** The bar is 1,600 px long and casts one unbroken shadow. A slow move along it, letters catch the light one after another.

### cut 1, 0:30.8 to 0:39.3

> Step one: cut. A program called the tokenizer cuts the text into seven pieces, before the model gets it.

- **On the screen:** `Step 1: cut` (64 px, 0:31.4 to 0:39.3); `tokenizer` (64 px, 0:33.9 to 0:39.5); `The | ·kang | aroo | ·ate | ·a | ·strawberry | .` (96 px, 0:35.1 to 0:52.1); `dot = space in front` (56 px, 0:35.8 to 0:42.5).
- **Who does what to what:** The tokenizer (a program) cuts the text. After that, the model gets it.
- **What moves:** A slim steel gate with the label `tokenizer` enters at the left on `tokenizer` and passes over the bar. On `cuts` it starts; at each of the six places the bar parts with a click and a gap of 16 px opens. It is through on `seven pieces`: in this moment the four red dots come up at the left of kang, ate, a, strawberry, with the label `dot = space in front`. The graphite model stands far back, dark: nothing has reached it. The strip: the arrow between text and tokens is lit.
- **The viewer knows:** A program, not the model, cuts the text. First the cut, then the model.
- **Beautiful because:** The shadow of the bar breaks in seven. Thin light falls through the gaps onto the table.

### cut 2, 0:39.3 to 0:45.8

> Each piece is called a token. A token is a word, part of a word, or a symbol.

- **On the screen:** `7 tokens` (64 px, 0:40.5 to 0:45.8); `a word` (56 px, 0:42.5 to 0:45.8); `part of a word` (56 px, 0:43.2 to 0:45.8); `a symbol` (56 px, 0:44.1 to 0:46.4).
- **Who does what to what:** Each piece has a name: token. A token is a word, a part of a word, or a symbol.
- **What moves:** On `token` the label `7 tokens` and a thin bracket over all seven. Then the kinds, each pointed at on its word: ` ate` lifts (a word), ` kang` and `aroo` lift (part of a word), `.` lifts (a symbol). Each has its label under it and stays.
- **The viewer knows:** I can say what a token is, and I saw one of each kind.
- **Beautiful because:** The lifted blocks float 40 px, and their shadows soften. Nothing else moves.

### cut 3, 0:45.8 to 0:52.1

> Strawberry is one token. Kangaroo is two tokens: kang, and aroo.

- **On the screen:** `dot = space in front` (56 px, 0:48.7 to 0:52.4); `1 token` (64 px, 0:46.1 to 0:52.1); `2 tokens` (64 px, 0:48.4 to 0:52.1).
- **Who does what to what:** The word strawberry is one token. The word kangaroo is two tokens, kang and aroo.
- **What moves:** The camera goes to strawberry (`1 token`), then to kang, aroo (`2 tokens`: each lifts on its name). The label `dot = space in front` points at the dot of kang: the voice says nothing about it. Pull back to all seven. The period has a flat round mark, and not a dot like the space.
- **The viewer knows:** The longest word can be one token, and another word can be two. The cut does not follow the meaning.
- **Beautiful because:** Close: half of the frame height is one block. The glaze has tiny pits, the letters have an edge of light.

## Question 1, step 2: number (0:52.4 to 1:30.5, 91 words, 143 a minute)

### number 0, 0:52.4 to 0:59.6

> Step two: number. The tokenizer has a fixed list of tokens, called the vocabulary.

- **On the screen:** `Step 2: number` (64 px, 0:52.7 to 0:57.2); `vocabulary` (96 px, 0:57.5 to 1:03.9); `fixed list of tokens` (56 px, 0:55.8 to 1:00.0); `151,669 tokens` (64 px, 0:56.4 to 1:02.1).
- **Who does what to what:** The tokenizer has a list of tokens. It is called the vocabulary, and it does not change.
- **What moves:** The seven blocks stay in front, out of focus. Behind them a rack of rows rises, then goes on into the depth, row after row: 151,669 rows, 100 in a column. `fixed list of tokens` on `fixed list`, `151,669 tokens` after it, `vocabulary` on its word.
- **The viewer knows:** The vocabulary is a list of tokens, it is very long, and it is fixed.
- **Beautiful because:** White shelves to the horizon, window light across them. The scale is the beauty.

### number 1, 0:59.6 to 1:09.1

> The place of a token in the vocabulary is its token ID. For strawberry, in this model, it is 72,600.

- **On the screen:** `vocabulary of Qwen3-0.6B` (44 px, 1:04.2 to 1:09.0); `72,599 ·Smoking | 72,600 ·strawberry | 72,601 ·CMP` (64 px, 0:59.9 to 1:09.0); `token ID` (72 px, 1:02.4 to 1:09.5).
- **Who does what to what:** Each token has one place in the vocabulary. The number of this place is its token ID. In this model it is 72,600 for strawberry.
- **What moves:** The camera runs along the rack and stops on three rows: 72,599 Smoking, 72,600 strawberry, 72,601 CMP (the real neighbors, each with the red dot of its space). Row 72,600 slides out 60 px. On `token ID` a blue plate, 72,600, comes off the row and is pressed on the front edge of our strawberry block. `vocabulary of Qwen3-0.6B` on `For strawberry`. In the rest the other six get their plates, with a click each.
- **The viewer knows:** A token ID is a place in the list of this model. Strawberry has 72,600.
- **Beautiful because:** First blue of the film. The neighbors have nothing to do with a strawberry, and one sees it.

### number 2, 1:09.1 to 1:17.2

> A token ID is only an address, like a house number: a higher number does not mean a bigger or better token.

- **On the screen:** `13 | 72,600` (120 px, 1:10.3 to 1:17.2); `. | ·strawberry` (92 px, 1:10.3 to 1:17.2); `only an address` (64 px, 1:10.5 to 1:17.2); `not bigger, not better` (64 px, 1:13.1 to 1:17.2).
- **Who does what to what:** A token ID says where a token is in the list, as a house number says where a house is. A higher number is not a bigger or better token.
- **What moves:** Two blocks of the same height AND the same width on the table, the period (13) and strawberry (72,600): the widths are equal here, so that `not bigger` is true of the picture. Behind them the rack as a street of rows with the two places lit, near and far: the numbers are on the rows, as on houses, and nothing is drawn as a house. On `a higher number` one thin line of light runs across the top of both blocks. `not bigger, not better`.
- **The viewer knows:** A higher number is a place further down the list, and not a bigger or better token.
- **Beautiful because:** Two objects, one line of light across both. Very still.

### number 3, 1:17.2 to 1:22.9

> Only the token IDs go into the model: seven numbers for our sentence.

- **On the screen:** `785 98286 75765 29812 264 72600 13` (56 px, 1:17.9 to 1:22.9); `AI model` (72 px, 1:19.0 to 1:30.5).
- **Who does what to what:** Token IDs go into the model. Nothing else goes in.
- **What moves:** The seven blocks turn by 60 degrees, so that the camera sees only the blue edges. On `go into` the seven numbers slide off as plates into the slot of a large graphite block, `AI model`. The red faces stay behind on the table. The strip lights `token IDs`, then `model`.
- **The viewer knows:** The model gets seven numbers. The letters stay outside.
- **Beautiful because:** The red faces are lit from behind and stay in the picture, out of focus, while the numbers go.

### number 4, 1:22.9 to 1:30.5

> In training, the model reads huge amounts of text as token IDs, and learns which ID comes next.

- **On the screen:** `in training: text as token IDs` (56 px, 1:23.2 to 1:27.6); `which ID comes next` (64 px, 1:27.6 to 1:30.7).
- **Who does what to what:** In training, the model reads huge amounts of text as token IDs. It learns which token ID comes next.
- **What moves:** The graphite model stands open at the slot. From the depth of the room rows of blue plates run in, many rows, all numbers (real IDs of real sentences): `in training: text as token IDs`. On `learns` the last plate of one row is turned face down; thin lines go from ALL plates of the row before it to this one place, and it turns up: `which ID comes next`. No letters in this picture, and no line between only two neighbors (that is what the counting of bpe does).
- **The viewer knows:** The numbers mean something to the model because it learned which number comes next.
- **Beautiful because:** Blue rows from the horizon into one dark stone, calm as rain.

## What comes out: why it can write, and not spell (1:30.8 to 2:04.9, 82 words, 144 a minute)

### out 0, 1:30.8 to 1:37.5

> The model answers with token IDs, too. The tokenizer turns them back into text.

- **On the screen:** `AI model` (72 px, 1:30.8 to 1:44.0); `32 72600 374 264 10226 13779` (56 px, 1:32.1 to 1:37.9); `A | ·strawberry | ·is | ·a | ·sweet | ·fruit` (80 px, 1:35.0 to 1:38.3).
- **Who does what to what:** The model gives token IDs. The tokenizer turns them back into text.
- **What moves:** The other side of the graphite model, and the strip now runs backward (the arrows point back to text). On `token IDs` blue plates come out of a slot: 32, 72600, 374, 264, 10226, 13779 (the real start of the answer to: Write a short sentence about a strawberry). They pass the steel gate of before, in the other direction, and on `turns them back` each plate is a red block: A, strawberry, is, a, sweet, fruit. There is no rack and no wall in this picture.
- **The viewer knows:** The same path backward: numbers come out, and the tokenizer makes them words.
- **Beautiful because:** The gate that cut now builds. Blue goes in, red comes out, in one move of the camera.

### out 1, 1:37.5 to 1:44.0

> So to write strawberry, the model only picks one number: 72,600.

- **On the screen:** `72,600 ·strawberry` (96 px, 1:38.1 to 1:44.0); `to write: pick 1 number` (64 px, 1:39.4 to 1:44.5).
- **Who does what to what:** To write strawberry, the model picks one number.
- **What moves:** The plate 72600 stays in the light, the others go dark. The model gives this one plate, the gate makes of it the whole block strawberry, with its dot and with no error in it. `to write: pick 1 number`.
- **The viewer knows:** This is why the model can write the word: it is one number.
- **Beautiful because:** One plate, one word, in two depths of the picture.

### out 2, 1:44.0 to 1:50.4

> But to spell it, the model needs the letters. And this number has no letters in it.

- **On the screen:** `72,600` (160 px, 1:44.0 to 1:50.4); `? ? ? ? ? ? ? ? ? ?` (72 px, 1:45.7 to 1:50.7); `no letters in it` (64 px, 1:48.3 to 1:52.0).
- **Who does what to what:** To spell it, the model needs the letters. The number has no letters in it.
- **What moves:** The plate 72,600 stands large. On `needs the letters` ten empty sockets open in a row before it, each with a faint ?. The plate fits into none of them. `no letters in it`.
- **The viewer knows:** Spelling needs the letters, and the model has only the number.
- **Beautiful because:** Ten empty sockets with a soft shadow in each.

### out 3, 1:50.4 to 2:00.5

> You can say a word and still misspell it. The model has the same problem. It can spell strawberry only from what its training text taught it.

- **On the screen:** `you: say it, and still misspell it` (60 px, 1:52.0 to 1:57.4); `only from training text` (60 px, 1:57.4 to 2:01.1).
- **Who does what to what:** You can say a word and still misspell it. The model has the same problem. It can spell strawberry only from what its training text taught it.
- **What moves:** This comparison lasts for one sentence. A person from behind, at the table, says the word (a sound wave in red from the head); the hand writes s t r a w b e r y on paper, with one R too few: `you: say it, and still misspell it`. On `The model` the person is gone, and the plate 72,600 stands with the ten sockets again. On `only from` the sockets get their letters, S, T, R, E, W, N, T, E, R, R, Y, from the dark side, the eleventh without a socket: `only from training text`. No cards and no letters inside of the model.
- **The viewer knows:** To write or say a word is not to spell it. The spelling comes only from training text.
- **Beautiful because:** A hand and a pencil in daylight, then the same light on the sockets.

### out 4, 2:00.5 to 2:04.9

> Larger models learned more spellings, and are often right.

- **On the screen:** `larger models: often right` (64 px, 2:00.8 to 2:04.9).
- **Who does what to what:** Larger models learned more spellings. They are often right.
- **What moves:** A second, larger graphite block comes up behind the small one, with NO letters (no larger model was run). `larger models: often right`.
- **The viewer knows:** Larger models are often right, so mine may spell it.
- **Beautiful because:** Two stones, one behind the other, in the light of the window.

## The test (2:05.2 to 2:24.9, 49 words, 149 a minute)

### test 0, 2:05.2 to 2:14.2

> Our small model got two hundred words to spell, in the same way. Each word was one token: only 73 right.

- **On the screen:** `200 words` (64 px, 2:06.6 to 2:14.2); `example: heavy, H-E-A-V-Y` (48 px, 2:08.2 to 2:24.9); `Qwen3-0.6B, thinking off` (44 px, 2:08.6 to 2:14.2); `1 word = 1 token` (64 px, 2:09.9 to 2:24.9); `73 right` (120 px, 2:11.6 to 2:24.9).
- **Who does what to what:** Our small model gets 200 words, in the same way as in the hook. Each word is one token. It spells 73 right.
- **What moves:** The small graphite block alone again. A tray with 200 small blocks, 20 by 10 (the real words and results of `spell.json`), each with its red dot. `200 words`. On `in the same way` the chat of the hook comes small: `example: heavy, H-E-A-V-Y` and `Qwen3-0.6B, thinking off`: both stay to the end of the test. On `73` the 73 blocks that are right turn red side up, in a wave; 127 stay grey. Never write `127 wrong`: ten of them are not misspelled, they have no letters.
- **The viewer knows:** With one token for each word, 73 of 200 are right: it knows these spellings.
- **Beautiful because:** The tray from a low angle, red tiles scattered in grey. One sees at once that it is less than half, and not nothing.

### test 1, 2:14.2 to 2:24.9

> Then we put spaces between the letters. Now each letter was its own token, so the model only had to repeat the letters: all two hundred right.

- **On the screen:** `thinking off` (44 px, 2:14.2 to 2:24.9); `s t r a w b e r r y` (80 px, 2:15.1 to 2:24.9); `1 letter = 1 token` (64 px, 2:17.6 to 2:21.1); `letters in, letters out` (56 px, 2:21.1 to 2:24.9); `200 right` (120 px, 2:22.0 to 2:24.9).
- **Who does what to what:** We put spaces between the letters. Now each letter is its own token. The model only has to repeat the letters. It spells all 200 right.
- **What moves:** Silence before this beat. On `spaces` the strawberry block opens into ten small blocks, s t r a w b e r r y, with a red dot at each: one can type this. Each gets a blue plate (274, 259, 435, 264, 289, 293, 384, 435, 435, 379). On `repeat the letters` the label is `letters in, letters out` (it stands in the place of `1 letter = 1 token`), and the ten plates go into the model (274 259 435 264 289 293 384 435 435 379) and ten OTHER plates come out in the same order (50 9285 10911 6691 13002 7671 13431 10911 10911 29137: S -T -R -A -W -B -E -R -R -Y). On `all two hundred` the whole tray turns red in one wave.
- **The viewer knows:** When each letter is its own token, the model repeats them, and all 200 are right. I can try it.
- **Beautiful because:** The turn of the film: silence, then the full red tray in full light. The loudest moment of the sound.

## Why not words, why not letters (2:25.2 to 2:45.7, 51 words, 149 a minute)

### why 0, 2:25.2 to 2:33.7

> So why not always use one token for each letter? Then our sentence has 30 tokens, not seven: much more work.

- **On the screen:** `1 token per letter?` (64 px, 2:25.5 to 2:33.7); `30 tokens, with spaces` (96 px, 2:29.8 to 2:33.7); `7 tokens` (96 px, 2:30.6 to 2:33.7).
- **Who does what to what:** Why not always one token for each letter? Then our sentence is 30 tokens. Then the model has much more to do.
- **What moves:** It grows out of the test: the row of letter blocks stays, and our whole sentence joins it as letters: 30 small blocks (25 letters, 4 spaces as blocks with a red dot only, 1 period). The row runs over both sides of the frame. `1 token per letter?`, `30 tokens, with spaces`. Under it the seven blocks: `7 tokens`. On `work` both rows go into the model at the same speed: the seven are in, the 30 are still going.
- **The viewer knows:** One token for each letter works, and it costs a long list. This is the reason against it.
- **Beautiful because:** Two rows on one table, in the same light, and the long one leaves the frame.

### why 1, 2:33.7 to 2:39.9

> And one token for each whole word? Then each new word would have no token ID.

- **On the screen:** `1 token per word?` (64 px, 2:33.9 to 2:39.9); `kangaroo | ate | strawberry` (64 px, 2:34.2 to 2:39.9); `strewnterry` (92 px, 2:36.8 to 2:39.9); `no token ID` (64 px, 2:37.4 to 2:40.3).
- **Who does what to what:** With one token for each whole word, a new word has no token ID.
- **What moves:** The seven blocks close to three of the whole words on a short rack (kangaroo, ate, strawberry) (`1 token per word?`). On `new word` the block `strewnterry` comes along the rows and finds none. On `no token ID` its edge stays white: no blue plate.
- **The viewer knows:** Reason against whole words: a new word has no token ID.
- **Beautiful because:** The white edge between blue edges is the only empty place.

### why 2, 2:39.9 to 2:45.7

> So frequent words are one token, and other words are built from smaller tokens.

- **On the screen:** `frequent: 1 token` (64 px, 2:40.4 to 2:45.7); `other: smaller tokens` (64 px, 2:42.5 to 2:45.7); `·strawberry | ·kang | aroo` (92 px, 2:39.9 to 2:45.7).
- **Who does what to what:** A frequent word is one token. Another word is built from smaller tokens.
- **What moves:** Left: strawberry with its red dot, one block, `frequent: 1 token`. Right: kang and aroo come together, `other: smaller tokens`. Both have their blue edges.
- **The viewer knows:** Frequent words are one token, and others are built from smaller tokens.
- **Beautiful because:** Large, calm, three blocks.

## Question 2: who makes the tokens (2:46.0 to 4:00.6, 158 words, 127 a minute)

### bpe 0, 2:46.0 to 2:50.6

> Who makes the tokens? A computer, by counting.

- **On the screen:** `2 Who makes the tokens?` (72 px, 2:46.0 to 2:50.6); `counting` (120 px, 2:49.0 to 2:51.1).
- **Who does what to what:** A computer makes the tokens. It counts.
- **What moves:** Question 2 stands as a card: `2 Who makes the tokens?`. The strip: a small box `vocabulary` opens under the arrow between tokens and token IDs and is lit; `model` fades to an outline (the model does not exist yet). On `by counting` the word stands large.
- **The viewer knows:** We go back in time: now the list is made.
- **Beautiful because:** The light goes back to early morning: the day starts again.

### bpe 1, 2:50.6 to 2:58.1

> Take a tiny text: berry, berry, ferry, her, error. At the start, each letter is one token.

- **On the screen:** `tiny text` (56 px, 2:51.1 to 2:58.1); `berry | berry | ferry | her | error` (92 px, 2:52.1 to 3:22.9); `1 letter = 1 token` (64 px, 2:54.8 to 2:58.1).
- **Who does what to what:** Our text has five words. At the start each letter is its own token.
- **What moves:** Five rows on the table, one for each word; each letter is a block of its own, 23 blocks. Each word lands on its name. On `At the start` all gaps open a little.
- **The viewer knows:** The text is tiny, and I can see all of it.
- **Beautiful because:** 23 blocks in five rows from above at 35 degrees, with long shadows. This set stays for 60 seconds.

### bpe 2, 2:58.1 to 3:07.0

> Count each pair of neighbors, side by side. E and R: five times. No other pair comes more often.

- **On the screen:** `e r 5 | r r 4 | r y 3 | b e 2 | 4 pairs 1` (64 px, 2:58.6 to 3:07.9).
- **Who does what to what:** We count each pair of neighbors, two tokens side by side. E and R are neighbors five times. No other pair comes more often.
- **What moves:** On `side by side` two neighbors light with a bracket. Right of the rows, columns of small graphite cubes grow: one column for each pair, the pair on its foot. Each pair in the rows lights one time and sends a cube to its column (8 pairs, 18 cubes, 2 s). On `E and R` the five places light again, all at one time, and the column e r shows 5. On `No other pair` the other columns stand beside it, lower: r r 4, r y 3, b e 2, four pairs with 1.
- **The viewer knows:** Counting means: look at all neighbors, in all words. The highest count is 5.
- **Beautiful because:** The cubes fly in short arcs and land with ticks that rise in pitch.

### bpe 3, 3:07.0 to 3:11.8

> So join E and R. E R is now one token.

- **On the screen:** `join 1: e + r` (64 px, 3:07.5 to 3:11.8); `er r 4 | r y 3 | b er 2` (64 px, 3:11.2 to 3:14.0).
- **Who does what to what:** We join E and R. Now E R is one token, at each place.
- **What moves:** On `join` the e and the r slide together at all five places and become one block, `er`. The seam closes with a thin line of light. 23 tokens are now 18. The line `join 1: e + r` starts a short list at the left.
- **The viewer knows:** A join makes one new token from two.
- **Beautiful because:** Five seams close in the same moment, and one sound.

### bpe 4, 3:11.8 to 3:15.6

> Count again and join again: E R R,

- **On the screen:** `2: er + r = err` (60 px, 3:14.0 to 3:22.9); `err y 3 | b err 2` (64 px, 3:14.4 to 3:16.7).
- **Who does what to what:** We count again and join again. First E R R.
- **What moves:** The whole round takes 7.6 s with the next two beats, and the voice says only the new tokens. The columns of this round (er r 4, r y 3, b er 2) stand before the voice starts. On `E R R` the four places close to `err`, the line says `2: er + r = err`. The next columns grow at once.
- **The viewer knows:** The same step again: the new token is err.
- **Beautiful because:** The same move as before, so the eye can follow: count, column, join.

### bpe 5, 3:15.6 to 3:18.3

> then E R R Y,

- **On the screen:** `3: err + y = erry` (60 px, 3:16.7 to 3:22.9); `b erry 2` (64 px, 3:17.1 to 3:19.2).
- **Who does what to what:** Then E R R Y.
- **What moves:** On `E R R Y` the three places close to `erry`: `3: err + y = erry`. The columns were err y 3, b err 2. The next ones grow at once.
- **The viewer knows:** The new token is erry.
- **Beautiful because:** Faster, a little closer.

### bpe 6, 3:18.3 to 3:21.9

> then berry: berry is one token.

- **On the screen:** `4: b + erry = berry` (60 px, 3:19.2 to 3:22.9).
- **Who does what to what:** Then berry. Berry is one token.
- **What moves:** The columns were b erry 2. On `berry` the two words close to one block each: `4: b + erry = berry`. On `berry is one token` both lift. 11 tokens are now 9. The list of joins stays at the left until the name comes.
- **The viewer knows:** After four joins a whole word is one token.
- **Beautiful because:** The two whole blocks are the only ones with one face; the light goes over them.

### bpe 7, 3:21.9 to 3:28.5

> The technical name is byte pair encoding: join the most frequent neighbors, again and again.

- **On the screen:** `byte pair encoding` (110 px, 3:23.2 to 3:28.7); `byte: how a computer stores text` (44 px, 3:23.4 to 3:28.7); `join the most frequent neighbors` (60 px, 3:24.7 to 3:28.7).
- **Who does what to what:** The technical name of this method is byte pair encoding. It joins the most frequent neighbors, again and again.
- **What moves:** The table goes out of focus. `byte pair encoding`, 110 px, stands over it. Under it, small: `byte: how a computer stores text` (not said). The rule: `join the most frequent neighbors`.
- **The viewer knows:** The name of what I have just done.
- **Beautiful because:** Raised letters on plaster, over the four joins that one has just seen.

### bpe 8, 3:28.5 to 3:32.5

> People choose how many joins to make: here, four.

- **On the screen:** `people choose: here 4 joins` (60 px, 3:28.7 to 3:32.5); `berry | berry | f erry | h er | err o r` (92 px, 3:28.7 to 3:32.5).
- **Who does what to what:** People choose how many joins are made. Here it is four.
- **What moves:** Back in focus: berry, berry, f erry, h er, err o r. The list of four joins gets a line under it: `people choose: here 4 joins`. Nothing is said of ferry: it stays in two blocks in grey light.
- **The viewer knows:** The joins stop because people say so.
- **Beautiful because:** The final state of the table, 9 blocks, in full light.

### bpe 9, 3:32.5 to 3:38.1

> Now the vocabulary is fixed: the alphabet, and our four joined tokens.

- **On the screen:** `tiny vocabulary: 30 tokens` (64 px, 3:33.1 to 3:38.1); `fixed` (72 px, 3:34.0 to 3:38.1); `a to z | 27 er | 28 err | 29 erry | 30 berry` (60 px, 3:34.8 to 3:38.3).
- **Who does what to what:** The vocabulary is fixed. It has the alphabet and our four joined tokens.
- **What moves:** The 26 letters of the alphabet stand in a short rack from the start, 1 a to 26 z, small: all of them, also those that the tiny text does not have. The four joined tokens go into the rows 27 to 30. Each gets its blue plate. `tiny vocabulary: 30 tokens`. On `fixed` the frame of the rack closes.
- **The viewer knows:** The list is finished. It has every letter.
- **Beautiful because:** The rack of before, small enough to read every row.

### bpe 10, 3:38.1 to 3:51.0

> A new word, strawberry: the tokenizer starts with letters, and repeats the same joins. Six tokens: S, T, R, A, W, berry. So six token IDs.

- **On the screen:** `new word` (56 px, 3:38.4 to 3:48.4); `s | t | r | a | w | berry` (92 px, 3:39.1 to 3:51.0); `1 a | 18 r | 19 s | 20 t | 23 w | 30 berry` (60 px, 3:48.4 to 3:51.0); `19 20 18 1 23 30` (72 px, 3:48.6 to 3:51.0).
- **Who does what to what:** The tokenizer starts a new word, strawberry, with letters. It repeats the same joins. It makes six tokens. So six token IDs.
- **What moves:** Ten letter blocks come in on `starts with letters`: s t r a w b e r r y, with `new word`. On `repeats the same joins` the four joins of the list light in order, 0.4 s each, and b e r r y closes to one block. Six blocks are left and stay; each lifts as the voice names it: S, T, R, A, W, berry. On `six token IDs` the six rows of the tiny rack light, and the plates 19, 20, 18, 1, 23, 30 go to the six edges, then toward the slot of the model.
- **The viewer knows:** A new word is cut with the same joins. I could do this on paper.
- **Beautiful because:** The word of the hook, in our hands. The plates come in the rhythm of the names.

### bpe 11, 3:51.0 to 4:00.6

> For real tokenizers, computers count pairs in web pages, books, and much more. There, strawberry is frequent enough to be one token.

- **On the screen:** `web pages, books` (64 px, 3:54.0 to 3:57.9); `text of this model: not public` (48 px, 3:54.4 to 3:57.9); `er | err | erry | berry | ·strawberry` (72 px, 3:56.8 to 4:00.8); `real vocabulary: 1 token` (64 px, 3:57.9 to 4:00.8).
- **Who does what to what:** For a real tokenizer, computers count pairs in web pages, books and more. There strawberry is frequent, so it became one token.
- **What moves:** The five rows of the table go on into the depth, rows of letters to the horizon; `web pages, books`, and small `text of this model: not public`. A row of graphite columns counts far back: it is computers that count, and the steel gate (the tokenizer) is not there. On `There` the blocks er, err, erry, berry, strawberry stand as steps into the depth (our four joins are in the real list too, in this order). On `frequent` the last one, with its red dot, lights: `real vocabulary: 1 token`.
- **The viewer knows:** Six tokens with our tiny text, one token with a huge text: the same method.
- **Beautiful because:** The shot to send: our small table becomes a landscape.

## Question 3: why should you care (4:00.9 to 4:34.8, 79 words, 140 a minute)

### care 0, 4:00.9 to 4:07.5

> And why should you care? AI companies often set prices and limits in tokens.

- **On the screen:** `3 Why should you care?` (72 px, 4:00.9 to 4:03.8); `price: per token` (64 px, 4:04.5 to 4:07.5); `limit: in tokens` (64 px, 4:05.3 to 4:07.5).
- **Who does what to what:** AI companies set prices and limits in tokens.
- **What moves:** Question 3 stands as a card: `3 Why should you care?`. The seven tokens of our sentence pass a small graphite counter, 1 to 7: `price: per token`. Then the row goes to the slot of the model on a shelf of a fixed length, new blocks come in at the right until the shelf is full: `limit: in tokens`. The next block waits outside.
- **The viewer knows:** Tokens are what one pays, and what a model can take.
- **Beautiful because:** Noon light, hard and bright. The shelf is the only moving thing.

### care 1, 4:07.5 to 4:18.0

> Here is the same short text in two languages. English: 33 tokens. Shan, a language of Myanmar: 376.

- **On the screen:** `Article 1, Universal Declaration of Human Rights` (48 px, 4:07.8 to 4:11.7); `the whole article in English, cut in its 33 tokens` (30 px, 4:08.0 to 4:21.8); `the whole article in Shan over its 376 tokens` (30 px, 4:13.8 to 4:21.8); `Qwen3-0.6B tokenizer` (44 px, 4:11.4 to 4:21.8); `English: 33 tokens` (96 px, 4:11.4 to 4:21.8); `Shan: 376 tokens` (96 px, 4:14.0 to 4:21.8); `over 11 times` (64 px, 4:16.1 to 4:21.8).
- **Who does what to what:** The same short text in English is 33 tokens. In Shan it is 376.
- **What moves:** The whole article stands there from the start, small (30 px): two sentences in English, `Article 1, Universal Declaration of Human Rights`. On `English` gaps open in it: it is cut into its 33 tokens, all 33 are in the frame, with a bracket `English: 33 tokens`. On `Shan` the whole article in Shan stands under it, small, in the font Padauk, and under it 376 small blocks grow: row after row of 33, eleven rows and 13 more. Their faces are blank, and their edges are blue with the real token IDs. In the rest: `over 11 times`. `Qwen3-0.6B tokenizer`. The text on the screen does not say what part of a letter a token is.
- **The viewer knows:** The same short text has 33 tokens in English, and I see all of them, and 376 in Shan.
- **Beautiful because:** The wall of blocks rises out of the frame while the row of 33 stays in front of it.

### care 2, 4:18.0 to 4:27.5

> One likely reason: Shan was rare in the counted text, so few of its pairs were joined. Its words stay in many small tokens.

- **On the screen:** `likely: rare in the text, few joins` (60 px, 4:22.0 to 4:27.5); `human: 1 token` (64 px, 4:23.9 to 4:27.7); `ၵူၼ်း (human): 8 tokens` (64 px, 4:24.3 to 4:27.7).
- **Who does what to what:** One likely reason: Shan was rare in the text that was counted. So few Shan neighbors were joined, and Shan words stay in many small tokens.
- **What moves:** The rack of joins: rows of many scripts, and a few rows with one Shan letter (ၵ 150467, ႁ 150468, ၼ 151523), none with two (no picture of the counted text, because nobody outside has seen it). `likely: rare in the text, few joins`: the word likely stays. On `Its words` the word human, one block (3738), and under it the Shan word for human, ၵူၼ်း, eight small blocks with their real IDs and no letters on the face.
- **The viewer knows:** One likely reason is in the counted text.
- **Beautiful because:** One block over eight, the same word.

### care 3, 4:27.5 to 4:34.8

> So check an AI model when it spells or counts letters. And expect some languages to cost more.

- **On the screen:** `check: spelling` (64 px, 4:27.9 to 4:34.8); `check: letter counts` (64 px, 4:29.9 to 4:34.8); `33 tokens | 376 tokens` (96 px, 4:31.6 to 4:35.0).
- **Who does what to what:** A person checks what an AI model spells, and what it counts in a word. A person expects a higher price in some languages.
- **What moves:** Left: the sockets with the wrong letters. A hand goes along them, letter by letter: `check: spelling`. On `counts the letters` the hand counts the R in strawberry, 1, 2, 3: `check: letter counts`. On `And expect` at the right the row of 33 and the wall of 376 on one line, each under a counter.
- **The viewer knows:** I check spelling and letter counts, and I expect some languages to cost more.
- **Beautiful because:** The two pictures that one remembers, side by side.

## Recap (4:35.1 to 4:55.1, 41 words, 123 a minute)

### recap 0, 4:35.1 to 4:40.9

> So: text is cut into tokens, and only token IDs go into the model.

- **On the screen:** `text | tokens | token IDs | AI model` (72 px, 4:35.1 to 4:41.1).
- **Who does what to what:** Text is cut into tokens. Only token IDs go into the model.
- **What moves:** One picture from left to right, as wide as the frame: the sentence bar, the seven tokens, the seven blue IDs, the graphite model. Each part lights on its word. The strip on top moves down and becomes the labels of the parts.
- **The viewer knows:** The whole path in one picture.
- **Beautiful because:** The one wide shot of the whole studio, in the last low light of the day.

### recap 1, 4:41.0 to 4:50.3

> Why strewnterry? For strawberry, the model got one number and no letters. It spelled from memory, and made a mistake.

- **On the screen:** `S-T-R-E-W-N-T-E-R-R-Y` (110 px, 4:41.4 to 4:50.3); `72,600` (160 px, 4:44.8 to 4:50.7); `no letters` (72 px, 4:45.4 to 4:50.7); `from memory: a mistake` (64 px, 4:47.5 to 4:52.5).
- **Who does what to what:** The model got one number for strawberry and no letters. It spelled from memory. It made a mistake.
- **What moves:** The hook again: the answer in red blocks. In front of the slot only 72,600. On `no letters` the ten empty sockets. On `from memory` the low light in the stone is on, and the wrong letters are in the sockets: `from memory: a mistake`.
- **The viewer knows:** The answer to the question of the film, with both halves.
- **Beautiful because:** The first picture again, now from the side of the model.

### recap 2, 4:50.3 to 4:55.1

> You read letters. AI models read tokens.

- **On the screen:** `You read letters. AI models read tokens.` (96 px, 4:50.8 to 4:55.9).
- **Who does what to what:** A person reads letters. An AI model reads tokens.
- **What moves:** Left half: the red letters of strawberry, lit on `You read letters`. Right half: one block from the front edge, 72,600, lit on `AI models read tokens`. The sentence stands under them.
- **The viewer knows:** I can repeat this sentence.
- **Beautiful because:** Red and blue, half and half. It says the last line with no sound. Then the end card.
