# Writes storyboard.md from check.json (the times) and from the text below. Run check.py first.
import json, os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "")
c = json.load(open(F + "data/check.json"))
mm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
B = {}
def b(k, who, moves, knows, beauty): B[k] = (who, moves, knows, beauty)
b(("hook", 0), "A small AI model spelled strawberry wrong. Its thinking mode was off. So it answered right away. It had one example.",
  "Frame one is in motion: eleven letter blocks fall into a row, S, T, R, E, W, N, T, E, R, R, Y, the last one lands on `strewnterry`. The row is the largest thing, with the name `Qwen3-0.6B`. On `spelled` the question comes over it: `Spell this word: strawberry`. On `thinking mode` the label `thinking mode off` stands at the name. On `It had` the rest of the real chat comes, small, with the tag `one example`: `Spell this word: heavy`, and then its answer `H-E-A-V-Y`. In hook 1, on `AI models`, the letters of strawberry stand over the row in pale grey, so that one sees with no sound that the answer is wrong.",
  "A small AI model spelled a simple word wrong, letter by letter.",
  "Low morning light from the left, long soft shadows on white plaster. The wrong answer has two thirds of the width of the frame.")
b(("hook", 1), "AI models (ChatGPT is one) read tokens. They do not read letter by letter.",
  "On `do not read` the chat and the eleven letter blocks lose their color and sink flat into the table. `letter by letter` stands over them and is struck through on `They`. On `tokens` TOKENS rises out of the table as porcelain letters, 220 px, with a soft thud. There is no strawberry block in this picture: the red dot is not explained yet.",
  "The topic is tokens. It is the reason for the wrong spelling.",
  "The light opens on `tokens`: the first full view of the bright studio.")
b(("hook", 2), "The film asks three questions.",
  "In one breath, 6.6 s. Each question comes on its first word, as a line of raised graphite letters on the table: 1 What are tokens?, 2 Who makes them?, 3 Why 11 times as many? On `eleven times` a row of 33 small blocks and a wall of 376 stand for a moment in the depth, out of focus.",
  "The film has three parts. The third one promises a number.",
  "Three lines in perspective, like three steps to the window.")
b(("cut", 0), "The film takes one sentence. It stays with us.",
  "Question 1 stays from the hook. The thin strip `text > tokens > token IDs > model` draws itself along the top, and `text` is lit red. On `The kangaroo` the sentence arrives as one long, uncut porcelain bar with raised red letters.",
  "This is the sentence of the film. It is text.",
  "The bar is 1,600 px long and casts one unbroken shadow. A slow move along it, letters catch the light one after another.")
b(("cut", 1), "The tokenizer (a program) cuts the text. After that, the model gets it.",
  "A slim steel gate with the label `tokenizer` enters at the left on `tokenizer` and passes over the bar. On `cuts` it starts; at each of the six places the bar parts with a click and a gap of 16 px opens. It is through on `seven pieces`: in this moment the four red dots come up at the left of kang, ate, a, strawberry, with the label `dot = space in front`. The graphite model stands far back, dark: nothing has reached it. The strip: the arrow between text and tokens is lit.",
  "A program, not the model, cuts the text. First the cut, then the model.",
  "The shadow of the bar breaks in seven. Thin light falls through the gaps onto the table.")
b(("cut", 2), "Each piece has a name: token. A token is a word, a part of a word, or a symbol.",
  "On `token` the label `7 tokens` and a thin bracket over all seven. Then the kinds, each pointed at on its word: ` ate` lifts (a word), ` kang` and `aroo` lift (part of a word), `.` lifts (a symbol). Each has its label under it and stays.",
  "I can say what a token is, and I saw one of each kind.",
  "The lifted blocks float 40 px, and their shadows soften. Nothing else moves.")
b(("cut", 3), "The word strawberry is one token. The word kangaroo is two tokens, kang and aroo.",
  "The camera goes to strawberry (`1 token`), then to kang, aroo (`2 tokens`: each lifts on its name). The label `dot = space in front` points at the dot of kang: the voice says nothing about it. Pull back to all seven. The period has a flat round mark, and not a dot like the space.",
  "The longest word can be one token, and another word can be two. The cut does not follow the meaning.",
  "Close: half of the frame height is one block. The glaze has tiny pits, the letters have an edge of light.")
b(("number", 0), "The tokenizer has a list of tokens. It is called the vocabulary, and it does not change.",
  "The seven blocks stay in front, out of focus. Behind them a rack of rows rises, then goes on into the depth, row after row: 151,669 rows, 100 in a column. `fixed list of tokens` on `fixed list`, `151,669 tokens` after it, `vocabulary` on its word.",
  "The vocabulary is a list of tokens, it is very long, and it is fixed.",
  "White shelves to the horizon, window light across them. The scale is the beauty.")
b(("number", 1), "Each token has one place in the vocabulary. The number of this place is its token ID. In this model it is 72,600 for strawberry.",
  "The camera runs along the rack and stops on three rows: 72,599 Smoking, 72,600 strawberry, 72,601 CMP (the real neighbors, each with the red dot of its space). Row 72,600 slides out 60 px. On `token ID` a blue plate, 72,600, comes off the row and is pressed on the front edge of our strawberry block. `vocabulary of Qwen3-0.6B` on `For strawberry`. In the rest the other six get their plates, with a click each.",
  "A token ID is a place in the list of this model. Strawberry has 72,600.",
  "First blue of the film. The neighbors have nothing to do with a strawberry, and one sees it.")
b(("number", 2), "A token ID says where a token is in the list, as a house number says where a house is. A higher number is not a bigger or better token.",
  "Two blocks of the same height AND the same width on the table, the period (13) and strawberry (72,600): the widths are equal here, so that `not bigger` is true of the picture. Behind them the rack as a street of rows with the two places lit, near and far: the numbers are on the rows, as on houses, and nothing is drawn as a house. On `a higher number` one thin line of light runs across the top of both blocks. `not bigger, not better`.",
  "A higher number is a place further down the list, and not a bigger or better token.",
  "Two objects, one line of light across both. Very still.")
b(("number", 3), "Token IDs go into the model. Nothing else goes in.",
  "The seven blocks turn by 60 degrees, so that the camera sees only the blue edges. On `go into` the seven numbers slide off as plates into the slot of a large graphite block, `AI model`. The red faces stay behind on the table. The strip lights `token IDs`, then `model`.",
  "The model gets seven numbers. The letters stay outside.",
  "The red faces are lit from behind and stay in the picture, out of focus, while the numbers go.")
b(("out", 0), "The model gives token IDs. The tokenizer turns them back into text.",
  "The other side of the graphite model, and the strip now runs backward (the arrows point back to text). On `token IDs` blue plates come out of a slot: 32, 72600, 374, 264, 10226, 13779 (the real start of the answer to: Write a short sentence about a strawberry). They pass the steel gate of before, in the other direction, and on `turns them back` each plate is a red block: A, strawberry, is, a, sweet, fruit. There is no rack and no wall in this picture.",
  "The same path backward: numbers come out, and the tokenizer makes them words.",
  "The gate that cut now builds. Blue goes in, red comes out, in one move of the camera.")
b(("out", 1), "To write strawberry, the model picks one number.",
  "The plate 72600 stays in the light, the others go dark. The model gives this one plate, the gate makes of it the whole block strawberry, with its dot and with no error in it. `to write: pick 1 number`.",
  "This is why the model can write the word: it is one number.",
  "One plate, one word, in two depths of the picture.")
b(("out", 2), "To spell it, the model needs the letters. The number has no letters in it.",
  "The plate 72,600 stands large. On `needs the letters` ten empty sockets open in a row before it, each with a faint ?. The plate fits into none of them. `no letters in it`.",
  "Spelling needs the letters, and the model has only the number.",
  "Ten empty sockets with a soft shadow in each.")
b(("out", 3), "You can say a word and still misspell it. The model has the same problem. It can spell strawberry only from what its training text taught it.",
  "This comparison lasts for one sentence. A person from behind, at the table, says the word (a sound wave in red from the head); the hand writes s t r a w b e r y on paper, with one R too few: `you: say it, and still misspell it`. On `The model` the person is gone, and the plate 72,600 stands with the ten sockets again. On `only from` the sockets get their letters, S, T, R, E, W, N, T, E, R, R, Y, from the dark side, the eleventh without a socket: `only from training text`. No cards and no letters inside of the model.",
  "To write or say a word is not to spell it. The spelling comes only from training text.",
  "A hand and a pencil in daylight, then the same light on the sockets.")
b(("test", 0), "Our small model gets 200 words, in the same way as in the hook. Each word is one token. It spells 73 right.",
  "The small graphite block alone again. A tray with 200 small blocks, 20 by 10 (the real words and results of `spell.json`), each with its red dot. `200 words`. On `in the same way` the chat of the hook comes small: `example: heavy, H-E-A-V-Y` and `Qwen3-0.6B, thinking off`: both stay to the end of the test. On `73` the 73 blocks that are right turn red side up, in a wave; 127 stay grey. Never write `127 wrong`: ten of them are not misspelled, they have no letters.",
  "With one token for each word, 73 of 200 are right: it knows these spellings.",
  "The tray from a low angle, red tiles scattered in grey. One sees at once that it is less than half, and not nothing.")
b(("test", 1), "We put spaces between the letters. Now each letter is its own token. The model only has to repeat the letters. It spells all 200 right.",
  "Silence before this beat. On `spaces` the strawberry block opens into ten small blocks, s t r a w b e r r y, with a red dot at each: one can type this. Each gets a blue plate (274, 259, 435, 264, 289, 293, 384, 435, 435, 379). On `repeat the letters` the label is `letters in, letters out` (it stands in the place of `1 letter = 1 token`), and the ten plates go into the model (274 259 435 264 289 293 384 435 435 379) and ten OTHER plates come out in the same order (50 9285 10911 6691 13002 7671 13431 10911 10911 29137: S -T -R -A -W -B -E -R -R -Y). On `all two hundred` the whole tray turns red in one wave.",
  "When each letter is its own token, the model repeats them, and all 200 are right. I can try it.",
  "The turn of the film: silence, then the full red tray in full light. The loudest moment of the sound.")
b(("why", 0), "Why not always one token for each letter? Then our sentence is 30 tokens. Then the model has much more to do.",
  "It grows out of the test: the row of letter blocks stays, and our whole sentence joins it as letters: 30 small blocks (25 letters, 4 spaces as blocks with a red dot only, 1 period). The row runs over both sides of the frame. `1 token per letter?`, `30 tokens, with spaces`. Under it the seven blocks: `7 tokens`. On `work` both rows go into the model at the same speed: the seven are in, the 30 are still going.",
  "One token for each letter works, and it costs a long list. This is the reason against it.",
  "Two rows on one table, in the same light, and the long one leaves the frame.")
b(("why", 1), "With one token for each whole word, a new word has no token ID.",
  "The seven blocks close to three of the whole words on a short rack (kangaroo, ate, strawberry) (`1 token per word?`). On `new word` the block `strewnterry` comes along the rows and finds none. On `no token ID` its edge stays white: no blue plate.",
  "Reason against whole words: a new word has no token ID.",
  "The white edge between blue edges is the only empty place.")
b(("why", 2), "A frequent word is one token. Another word is built from smaller tokens.",
  "Left: strawberry with its red dot, one block, `frequent: 1 token`. Right: kang and aroo come together, `other: smaller tokens`. Both have their blue edges.",
  "Frequent words are one token, and others are built from smaller tokens.",
  "Large, calm, three blocks.")
b(("bpe", 0), "A computer makes the tokens. It counts.",
  "Question 2 stands as a card: `2 Who makes the tokens?`. The strip: a small box `vocabulary` opens under the arrow between tokens and token IDs and is lit; `model` fades to an outline (the model does not exist yet). On `by counting` the word stands large.",
  "We go back in time: now the list is made.",
  "The light goes back to early morning: the day starts again.")
b(("bpe", 1), "Our text has five words. At the start each letter is its own token.",
  "Five rows on the table, one for each word; each letter is a block of its own, 23 blocks. Each word lands on its name. On `At the start` all gaps open a little.",
  "The text is tiny, and I can see all of it.", "23 blocks in five rows from above at 35 degrees, with long shadows. This set stays for 60 seconds.")
b(("bpe", 2), "We count each pair of neighbors, two tokens side by side. E and R are neighbors five times. No other pair comes more often.",
  "On `side by side` two neighbors light with a bracket. Right of the rows, columns of small graphite cubes grow: one column for each pair, the pair on its foot. Each pair in the rows lights one time and sends a cube to its column (8 pairs, 18 cubes, 2 s). On `E and R` the five places light again, all at one time, and the column e r shows 5. On `No other pair` the other columns stand beside it, lower: r r 4, r y 3, b e 2, four pairs with 1.",
  "Counting means: look at all neighbors, in all words. The highest count is 5.",
  "The cubes fly in short arcs and land with ticks that rise in pitch.")
b(("bpe", 3), "We join E and R. Now E R is one token, at each place.",
  "On `join` the e and the r slide together at all five places and become one block, `er`. The seam closes with a thin line of light. 23 tokens are now 18. The line `join 1: e + r` starts a short list at the left.",
  "A join makes one new token from two.", "Five seams close in the same moment, and one sound.")
b(("bpe", 4), "We count again and join again. First E R R.",
  "The whole round takes 7.6 s with the next two beats, and the voice says only the new tokens. The columns of this round (er r 4, r y 3, b er 2) stand before the voice starts. On `E R R` the four places close to `err`, the line says `2: er + r = err`. The next columns grow at once.",
  "The same step again: the new token is err.",
  "The same move as before, so the eye can follow: count, column, join.")
b(("bpe", 5), "Then E R R Y.",
  "On `E R R Y` the three places close to `erry`: `3: err + y = erry`. The columns were err y 3, b err 2. The next ones grow at once.",
  "The new token is erry.",
  "Faster, a little closer.")
b(("bpe", 6), "Then berry. Berry is one token.",
  "The columns were b erry 2. On `berry` the two words close to one block each: `4: b + erry = berry`. On `berry is one token` both lift. 11 tokens are now 9. The list of joins stays at the left until the name comes.",
  "After four joins a whole word is one token.",
  "The two whole blocks are the only ones with one face; the light goes over them.")
b(("bpe", 7), "The technical name of this method is byte pair encoding. It joins the most frequent neighbors, again and again.",
  "The table goes out of focus. `byte pair encoding`, 110 px, stands over it. Under it, small: `byte: how a computer stores text` (not said). The rule: `join the most frequent neighbors`.",
  "The name of what I have just done.",
  "Raised letters on plaster, over the four joins that one has just seen.")
b(("bpe", 8), "People choose how many joins are made. Here it is four.",
  "Back in focus: berry, berry, f erry, h er, err o r. The list of four joins gets a line under it: `people choose: here 4 joins`. Nothing is said of ferry: it stays in two blocks in grey light.",
  "The joins stop because people say so.",
  "The final state of the table, 9 blocks, in full light.")
b(("bpe", 9), "The vocabulary is fixed. It has the alphabet and our four joined tokens.",
  "The 26 letters of the alphabet stand in a short rack from the start, 1 a to 26 z, small: all of them, also those that the tiny text does not have. The four joined tokens go into the rows 27 to 30. Each gets its blue plate. `tiny vocabulary: 30 tokens`. On `fixed` the frame of the rack closes.",
  "The list is finished. It has every letter.",
  "The rack of before, small enough to read every row.")
b(("bpe", 10), "The tokenizer starts a new word, strawberry, with letters. It repeats the same joins. It makes six tokens. So six token IDs.",
  "Ten letter blocks come in on `starts with letters`: s t r a w b e r r y, with `new word`. On `repeats the same joins` the four joins of the list light in order, 0.4 s each, and b e r r y closes to one block. Six blocks are left and stay; each lifts as the voice names it: S, T, R, A, W, berry. On `six token IDs` the six rows of the tiny rack light, and the plates 19, 20, 18, 1, 23, 30 go to the six edges, then toward the slot of the model.",
  "A new word is cut with the same joins. I could do this on paper.",
  "The word of the hook, in our hands. The plates come in the rhythm of the names.")
b(("bpe", 11), "For a real tokenizer, computers count pairs in web pages, books and more. There strawberry is frequent, so it became one token.",
  "The five rows of the table go on into the depth, rows of letters to the horizon; `web pages, books`, and small `text of this model: not public`. A row of graphite columns counts far back: it is computers that count, and the steel gate (the tokenizer) is not there. On `There` the blocks er, err, erry, berry, strawberry stand as steps into the depth (our four joins are in the real list too, in this order). On `frequent` the last one, with its red dot, lights: `real vocabulary: 1 token`.",
  "Six tokens with our tiny text, one token with a huge text: the same method.",
  "The shot to send: our small table becomes a landscape.")
b(("care", 0), "AI companies set prices and limits in tokens.",
  "Question 3 stands as a card: `3 Why should you care?`. The seven tokens of our sentence pass a small graphite counter, 1 to 7: `price: per token`. Then the row goes to the slot of the model on a shelf of a fixed length, new blocks come in at the right until the shelf is full: `limit: in tokens`. The next block waits outside.",
  "Tokens are what one pays, and what a model can take.",
  "Noon light, hard and bright. The shelf is the only moving thing.")
b(("care", 1), "The same short text in English is 33 tokens. In Shan it is 376.",
  "The whole article stands there from the start, small (30 px): two sentences in English, `Article 1, Universal Declaration of Human Rights`. On `English` gaps open in it: it is cut into its 33 tokens, all 33 are in the frame, with a bracket `English: 33 tokens`. On `Shan` the whole article in Shan stands under it, small, in the font Padauk, and under it 376 small blocks grow: row after row of 33, eleven rows and 13 more. Their faces are blank, and their edges are blue with the real token IDs. In the rest: `over 11 times`. `Qwen3-0.6B tokenizer`. The text on the screen does not say what part of a letter a token is.",
  "The same short text has 33 tokens in English, and I see all of them, and 376 in Shan.",
  "The wall of blocks rises out of the frame while the row of 33 stays in front of it.")
b(("care", 2), "One likely reason: Shan was rare in the text that was counted. So few Shan neighbors were joined, and Shan words stay in many small tokens.",
  "The rack of joins: rows of many scripts, and a few rows with one Shan letter (ၵ 150467, ႁ 150468, ၼ 151523), none with two (no picture of the counted text, because nobody outside has seen it). `likely: rare in the text, few joins`: the word likely stays. On `Its words` the word human, one block (3738), and under it the Shan word for human, ၵူၼ်း, eight small blocks with their real IDs and no letters on the face.",
  "One likely reason is in the counted text.",
  "One block over eight, the same word.")
b(("care", 3), "A person checks what an AI model spells, and what it counts in a word. A person expects a higher price in some languages.",
  "Left: the sockets with the wrong letters. A hand goes along them, letter by letter: `check: spelling`. On `counts the letters` the hand counts the R in strawberry, 1, 2, 3: `check: letter counts`. On `And expect` at the right the row of 33 and the wall of 376 on one line, each under a counter.",
  "I check spelling and letter counts, and I expect some languages to cost more.",
  "The two pictures that one remembers, side by side.")
b(("recap", 0), "Text is cut into tokens. Only token IDs go into the model.",
  "One picture from left to right, as wide as the frame: the sentence bar, the seven tokens, the seven blue IDs, the graphite model. Each part lights on its word. The strip on top moves down and becomes the labels of the parts.",
  "The whole path in one picture.",
  "The one wide shot of the whole studio, in the last low light of the day.")
b(("recap", 1), "The model got one number for strawberry and no letters. It spelled from memory. It made a mistake.",
  "The hook again: the answer in red blocks. In front of the slot only 72,600. On `no letters` the ten empty sockets. On `from memory` the low light in the stone is on, and the wrong letters are in the sockets: `from memory: a mistake`.",
  "The answer to the question of the film, with both halves.",
  "The first picture again, now from the side of the model.")
b(("recap", 2), "A person reads letters. An AI model reads tokens.",
  "Left half: the red letters of strawberry, lit on `You read letters`. Right half: one block from the front edge, 72,600, lit on `AI models read tokens`. The sentence stands under them.",
  "I can repeat this sentence.", "Red and blue, half and half. It says the last line with no sound. Then the end card.")
b(("number", 4), "In training, the model reads huge amounts of text as token IDs. It learns which token ID comes next.",
  "The graphite model stands open at the slot. From the depth of the room rows of blue plates run in, many rows, all numbers (real IDs of real sentences): `in training: text as token IDs`. On `learns` the last plate of one row is turned face down; thin lines go from ALL plates of the row before it to this one place, and it turns up: `which ID comes next`. No letters in this picture, and no line between only two neighbors (that is what the counting of bpe does).",
  "The numbers mean something to the model because it learned which number comes next.",
  "Blue rows from the horizon into one dark stone, calm as rain.")
b(("out", 4), "Larger models learned more spellings. They are often right.",
  "A second, larger graphite block comes up behind the small one, with NO letters (no larger model was run). `larger models: often right`.",
  "Larger models are often right, so mine may spell it.",
  "Two stones, one behind the other, in the light of the window.")
T = {"hook": "Hook", "cut": "Question 1, step 1: cut", "number": "Question 1, step 2: number", "out": "What comes out: why it can write, and not spell", "test": "The test", "why": "Why not words, why not letters",
     "bpe": "Question 2: who makes the tokens", "care": "Question 3: why should you care", "recap": "Recap"}
o = ["# Storyboard", "", "Each time is from `timing.json` (voice af_heart, speed 1.0) and from `data/labels.py`, which `data/check.py` turned into times. 1920 x 1080. Sizes are the height of the type in px. The strip `text > tokens > token IDs > model` (44 px, at the top, from 0:24) and the captions are not counted as words on the screen. `data/storyboard.py` writes this page.", "",
     "**Colors.** White porcelain, pale plaster, daylight. **Strawberry red** is text: letters that a person reads. **Cobalt blue** is a token ID: what the model gets and gives. Graphite is what is neither: the model, the counts, the questions. Nothing else has a color.", "",
     "**A token** is a block with raised red letters on its face, upright, read from left to right. The face leans back by 12 degrees. Its front edge is a band of a third of its height, white until the token has a token ID, then blue with white numerals. Face and edge can be read in one shot. A red dot at the left of the face is the space. EACH picture of strawberry as one token has this dot: without the space before it, strawberry is three tokens, and viewers will try it. In the labels `·` is this dot. Width follows the letters, height is always the same.", "",
     "**Rule for the director:** at each moment the largest thing is what the sentence says. The state of a step stays until the next state is there. No label may leave earlier than its time here.", ""]
seen = None
for x in c["beats"]:
    k = (x["scene"], x["beat"]); who, moves, knows, beauty = B[k]
    if x["scene"] != seen:
        seen = x["scene"]; s = c["film"]["scenes"][seen]
        o += [f"## {T[seen]} ({mm(s['start'])} to {mm(s['end'])}, {s['words']} words, {s['words a minute']} a minute)", ""]
    o += [f"### {seen} {x['beat']}, {x['at']} to {mm(x['end'])}", "", f"> {x['say']}", ""]
    lab = [l for l in c["labels"] if l["id"].split('.')[0] == seen and x["start"] - 0.45 <= l["on"] < x["end"] - 0.45]
    if lab: o += ["- **On the screen:** " + "; ".join(f"`{l['text']}` ({l['px']} px, {mm(l['on'])} to {mm(l['off'])})" for l in lab) + "."]
    o += [f"- **Who does what to what:** {who}", f"- **What moves:** {moves}", f"- **The viewer knows:** {knows}", f"- **Beautiful because:** {beauty}", ""]
open(F + "storyboard.md", "w").write("\n".join(o))
used = {l["id"] for x in c["beats"] for l in c["labels"] if l["id"].split('.')[0] == x["scene"] and x["start"] - 0.45 <= l["on"] < x["end"] - 0.45}
print("labels not placed:", [l["id"] for l in c["labels"] if l["id"] not in used], "beats:", len(B), len(c["beats"]))
