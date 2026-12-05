# Writes storyboard.md from check.json (the times) and from the text below. Run check.py first.
import json, os
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "")
c = json.load(open(F + "data/check.json"))
mm = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
B = {}
def b(k, who, moves, cam, sound, knows): B[k] = (who, moves, cam, sound, knows)

b(("hook", 0), "A small AI model gets chapter one of Alice. We ask what the Rabbit took out of its pocket.",
  "MOVES: words of light lift off the printed page, fly over the grass in an arc and go into the slots of the graphite model (set piece 1; landing on 'chapter one of Alice'). NAMED BY the voice: 'A small AI model gets chapter one of Alice.' A hand in a dark sleeve puts the question strip under the pocket watch on 'We ask'. The answer line is empty. Label `Qwen3-0.6B, thinking off` (a name at the slot).",
  "Macro on the watch and the page, then a slow pull to table height.", "Ticks of the watch, a swarm of paper, a hum.", "A model got a text and a question.")
b(("hook", 1), "The first word comes after a long wait. The next words come fast.",
  "The second hand runs; a bar of light grows on the page and runs out of the frame: a wait, no seconds. MOVES: light goes round the slots of the model during the wait. Then the red blocks of the answer leap out one after the other, each with a spark: The, ·Rabbit, ·took, ·out, ·a, ·watch. NAMED BY: 'The first word comes after a long wait. The next come fast: a watch.'",
  "Held. Only the hand, the light and the bar move.", "Ticks alone, long. Then a fast row of six clicks.", "The first word is slow, the next are fast.")
b(("hook", 2), "Asked again, the answer starts almost at once.",
  "The strip goes in again. MOVES: only the first red block leaps out at once; its bar is a dot (the later ones are not faster than the first time, so no second answer is shown). NAMED BY: 'We ask again. The answer starts almost at once.'",
  "Back to the slot in one move.", "One click, one tick.", "The second time there is no wait.")
b(("hook", 3), "One letter changed: the first letter of the chapter, Alice with a small a. The long wait comes back.",
  "MOVES: the capital A of the first word of the chapter burns away from its edge, embers rise, and a small a is written in ink (set piece 2, on 'One letter changed'): `Alice > alice` at the first word of the page. The bar grows out of the frame again. NAMED BY: 'One letter changed: the first letter of the chapter, Alice with a small a. The long wait comes back.' `Why?` stands under it. The viewer has 2 s.",
  "Macro from the slot to the top left corner of the page, in on the A.", "A match, a pen. Then ticks again: the theme of the mystery.", "One letter at the top brings the wait back. Why?")
b(("hook", 4), "The reason is a memory that AI models like ChatGPT use. It is called the KV cache.",
  "MOVES: the camera tilts over the rim into a deep white chalk shaft whose wall is glass, ring on ring. The words of the page fly up and fall in, each becomes a ring that closes. Then the light goes round the shaft once and fills all rings together (set piece 3, on 'a memory'). NAMED BY: 'a memory that AI models like ChatGPT use: the KV cache' (the rings are the memory; they come back in keep and again as the same rings). `a memory`, then KV CACHE in letters of glass. One ring is one token.",
  "Tilt from the page to straight down.", "A glass ting for each ring, higher and higher; a reverse, a hit.", "The answer has a name, and I see it fill.")
b(("hook", 5), "Three questions: what does the model need for each new word, what does it keep, when can it not use what it kept?",
  "Three lines of white chalk letters appear on the rim, one for each question, as they are said: `1 What does it need?`, `2 What does it keep?`, `3 When can it not use it?`. They become the strip at the top and stay there to the end: the question of the step is lit. Nothing else moves.",
  "Held, looking down; the sun disc slides a hand's width on the wall.", "Three soft stamps.", "There are three questions, and I know the plan. Each is asked once, and only here.")
b(("look", 0), "A model writes one token at a time: a word, or part of a word.",
  "The first line of the plan lights (`1 What does it need?`). Beside the large shaft stands a small one with **eight flat sides** (the tiny model has 8 layers, one side for each). Camera straight at one flat side (layer 6). At its foot lies the graphite plug, dark. MOVES: one red block at a time falls onto the ledge: ·rabbit (a word), then ·waist and coat (part of a word). NAMED BY: 'A model writes one token at a time: a word, or part of a word.'",
  "Match: the round mouth becomes the eight-sided mouth, then down to the flat wall, straight on.", "Block clicks.", "A token is a word or a part of a word, and one comes at a time.")
b(("look", 1), "Our text: Alice, saw, a, rabbit, period, The (six tokens), each with a ring. What comes next?",
  "`TinyStories-1M` (a name at the model). MOVES: six red blocks land on six ledges, one below the other: Alice, ·saw, ·a, ·rabbit, ., ·The, and with each a glass ring lands on the model: one ring for one token. The period comes last of the first five and stands alone for a moment, so that one counts six. Under ·The an empty ledge with `?`. Label at the dots: `dot = space in front`. NAMED BY: 'Its text: Alice saw a rabbit. The. Each token gets a ring: six, with the period.' (the rings land before and while this is said). The viewer has 2 s at `What comes next?`.",
  "Straight on, no move.", "Six clicks, then rest.", "Each token has a ring. I know what we start with: six tokens, and one empty place.")
b(("look", 2), "For each token the model makes two lists of numbers: its key and its value.",
  "MOVES: six glass plates slide out of the chalk at each row in two places, first the keys (on 'key', `worked.rows.key_paper`), then the values (on 'value', `worked.rows.value`, two decimals): four cells each, warm for plus, cool for minus. NAMED BY: 'For each token, the model makes two lists of numbers: its key and its value.' `two lists of numbers`. The values stay at a third of their light.",
  "Straight on. In the rest, one slow move in on the rabbit row and back.", "Glass slides, one sound for a plate.", "Each token has two lists of numbers, its key and its value.")
b(("look", 3), "Think of the key as a label. The value is what the model takes.",
  "MOVES: a small paper label slips over each key plate (a comparison, told as one: the label is paper with the word of the token on it). The value plate stands there as what the model takes. NAMED BY: 'Think of the key as a label. The value is what the model takes.' `key = a label`, then `value = what the model takes`. The same words come back in keep 13. (Nothing is 'behind the label' any more.)",
  "Straight on, close on one row.", "Paper, then glass.", "The key is the label, the value is what the model takes.")
b(("look", 4), "From the newest token, The, the model makes a query. Think of the query as a question: which tokens matter now?",
  "The plug lights at ·The, the newest token. MOVES: a plate of light comes out of ·The, the query, and stays there (it never sits at the `?`): -1.5, -1.2, -1.6, -2.2. NAMED BY: 'From the newest token, the model makes a query. Think of the query as a question: which tokens matter now?' `query = a question`.",
  "Straight on.", "A breath, a low tone.", "The newest token asks: which tokens matter now?")
b(("look", 5), "The query goes to each key, as light. The better the match, the brighter the key. Rabbit matches best.",
  "**The match is light, not numbers.** MOVES (set piece 4, first half): the numbers of the query and of the keys go out, the plates stay. The query is light, it goes up from ·The to each key, one after the other, and each key lights as its share (0.9, 0.6, 1.2, 96.2, 0.4, 0.7 percent). Rabbit's key burns brightest. NAMED BY: 'The query goes to each key, as light. The better the match, the brighter the key. Rabbit matches best.' No scores, no multiplication. `best match` at the rabbit key.",
  "In to the keys, then out to six rows.", "Six tones, then a fire at rabbit.", "The query goes to every key, and the rabbit key shines.")
b(("look", 6), "The light that comes back is almost only the value of rabbit. This query takes 96 percent from rabbit.",
  "MOVES (set piece 4, second half): the light of rabbit's value flows as sparks in its own colors from rabbit to ·The (the mix is almost only rabbit's value: -0.12, -0.11, 0.21, 0.08 against -0.12, -0.11, 0.22, 0.08). NAMED BY: 'The light that comes back is almost only the value of rabbit. This query takes 96 percent from rabbit.' Five hair-thin beams from the others, one broad one from rabbit. `this query: 96% from rabbit`.",
  "Straight on, a slight drop toward ·The.", "Beam hum, the broad one is heard.", "The value of rabbit comes back to the newest token, and I know it is this query.")
b(("look", 7), "This is one query of many. Others take from other tokens. Together they lead to the next word: rabbit.",
  "MOVES: behind this one wall, the other 127 lights ignite (true counts of 128 queries), each from its own rows, many of them to other rows than rabbit; nothing is joined yet. then all of them rush into one block and the red block ·rabbit comes out of the plug and lands on the empty ledge. NAMED BY: 'This is one query of many. Others take from other tokens. Together they lead to the next word: rabbit.' `one query of many`.",
  "A breath outward.", "127 thin glass notes.", "One query is not the whole model: others look elsewhere.")
b(("look", 8), "For each new word, the model needs all keys and values.",
  "RESULT. MOVES: the six key plates and six value plates come together into one block of glass and stay (carry-over to keep 0). NAMED BY: 'So for each new word, the model needs all keys and values.' `it needs all keys and values`.",
  "Back one step, then close on the block of glass.", "One block click, then the plates ring once.", "We have what is needed, and it is all of the keys and values.")
b(("keep", 0), "We start with six tokens, each with a key and a value.",
  "The block of glass of the last shot comes down at the top of the side view (carry-over); the six rings of the small shaft show one key and one value each. MOVES: a scan light touches the six rings one after the other. NAMED BY: 'We start with six tokens, each with a key and a value.' `2 What does it keep?` is lit.",
  "Match on the glass, then the section from the side, far.", "Six soft ticks.", "I know what we start with.")
b(("keep", 1), "If the model keeps nothing, it makes them again: six, then seven, eight, nine.",
  "MOVES (set piece 5): all rings of a pass stand there empty, the light goes round and fills all rings at that side together; after each word ALL glass shatters and falls, and the rings are built again, six, then seven, eight, nine. After each pass one red block: ·rabbit ·was ·very ·happy. NAMED BY: 'it makes them again: for six tokens, then seven, eight, nine'. The sum writes itself: 6 + 7 + 8 + 9 = 30.",
  "Side view, far.", "One breath of light for each pass, and one tick for each ring; each break is larger.", "With nothing kept, the work is made again and again.")
b(("keep", 2), "All that work is lost each time. Thirty keys and thirty values, for four words.",
  "MOVES: after each word ALL glass shatters and falls to dust; at the fourth time the counter runs to 30. NAMED BY: 'All that work is lost each time.' The splinters stay in the light as dust. `work lost`, then `6 + 7 + 8 + 9 = 30` and the four red blocks (·rabbit ·was ·very ·happy).",
  "Held.", "The largest break, dust, a low note.", "Nothing kept costs thirty.")
b(("keep", 3), "Now the model keeps them, in a memory: the KV cache.",
  "MOVES: the rings stay. The light goes over them and nothing breaks. NAMED BY: 'Now the model keeps them, in a memory: the KV cache.' K lights all keys, V lights all values, on their words. `KV cache: keys and values, kept in memory`.",
  "Slow drop along the kept rings.", "Glass that rings on and does not stop.", "KV cache = keys and values that stay in memory.")
b(("keep", 4), "Six, then one, one, one: nine, not thirty. The text is the same.",
  "The first pass: six rings at once. Then one ring at a time falls in and locks (set piece 6, on 'then one, one, and one'). The four red blocks fly over the four of the last pass and fit, letter on letter. `6 + 1 + 1 + 1 = 9`. NAMED BY: 'for six tokens, then one, one, and one. Nine, not thirty.'",
  "Same side view, so that 30 and 9 can be compared.", "Three locks, a bell.", "Nine in place of thirty, and nothing is lost.")
b(("keep", 5), "One ring falls in for each new token: one key and one value.",
  "MOVES: a ring falls in from above and locks at the bottom, once more, slowly: it carries one key plate and one value plate. NAMED BY: 'One ring falls in for each new token: one key and one value.' `one new ring: 1 key, 1 value`.",
  "Close on the falling ring.", "One lock.", "Each new token adds one ring.")
b(("keep", 6), "Back to Alice: 2,743 keys and values before the first word, then one each for later tokens.",
  "Match cut to the large shaft. MOVES (set piece 7, on '2,743 tokens'): the camera falls down the whole shaft, past 2,743 rings; the light goes round the shaft one time and fills all rings together; at the bottom the model, and then one ring for each token. NAMED BY: 'keys and values for 2,743 tokens. That was the long wait. Each later token needed one.' The counter is the ring that the camera passes. `the long wait`, `each later token: 1`.",
  "The camera falls with the rings, then stops with them.", "Air that rises, a drop, then single clicks.", "The long wait was the keys and values of the whole text. A later token needs one.")
b(("keep", 7), "Does the model really use what is stored?",
  "The reason of the test. The large shaft: all rings stay lit: this is what is stored. MOVES: the light goes from the top to the bottom once and settles in the glass of the small shaft (the border; the KV cache comes back as a picture at the start of question three). NAMED BY: 'Does the model really use what is stored?' `does it use what is stored?`.",
  "Wide, the whole shaft, then down to the small one.", "One ring struck.", "I want to know if the stored numbers are really used.")
b(("keep", 8), "Or does the text decide? A test.",
  "Back to the small shaft, two things side by side: the red blocks of the text, and the glass with the stored keys and values (five rows). `A test: TinyStories-1M`, `the text, or what is stored?`. MOVES: each half lights when it is named. NAMED BY: 'Or does the text decide? A test.' Cut to the bet at once, no waiting.",
  "Straight on, two halves.", "Music thins out.", "I know what the test decides.")
b(("keep", 9), "We change one thing: the stored key and value of rabbit become those of fox. The text still says rabbit.",
  "The only thing that is changed: the key and value plates of rabbit in row 4. MOVES (set piece 8, on 'put in'): those plates freeze, crack and break; the fox plates rise from a second shaft of the same text with a fox and lock into the place. NAMED BY: 'We change one thing. The text says rabbit. In the KV cache, we put in the key and value of fox.' The text above does not change. `text: Alice saw a rabbit. The`, `stored: fox`.",
  "In on row 4.", "Frost, glass.", "One thing is changed: the stored fox. The text is not.")
b(("keep", 10), "Your guess: rabbit, or fox?",
  "Nothing moves. `rabbit, or fox?`. The viewer has 2.2 s.",
  "Held.", "Silence.", "I have to guess.")
b(("keep", 11), "The model wrote fox.",
  "MOVES: the query goes up from ·The, the broad beam comes back from the fox plate, and the red block ·fox lands under the block ·rabbit. The word fox is written in light. NAMED BY: 'The model wrote: fox.'",
  "Held, then a step closer.", "One low block click, a hit.", "The stored one decided.")
b(("keep", 12), "With ten animals, ninety times, it always wrote the stored one. What is stored decides.",
  "MOVES: ninety small pairs of blocks flip over the wall, text above, written below, all with a check. NAMED BY: 'With ten animals, ninety times, it always wrote the stored one. What is stored decides.' `10 animals: 90 times`, then `what is stored decides`.",
  "Up and back for the ninety.", "Ninety quick clicks as a roll, then one note.", "The rule of the test.")
b(("keep", 13), "With only the value of fox, the model writes fox. So the value is what the model takes.",
  "MOVES: rabbit's own key plate is put back, only the fox value plate stays; the beam from row 4 goes to the plug and the block ·fox comes out. NAMED BY: 'With only the value of fox, the model writes fox. So the value is what the model takes.' `only fox's value: it writes fox`, then `value: what the model takes` (the words of look 3). (The key's part is known from the search of look 5; nothing about it is said here.)",
  "Straight on, close.", "One click, one note.", "The value is what is taken.")
b(("again", 0), "When can it not use the KV cache? A key and a value come from the token and all before it, never from later ones.",
  "The question of the step (in the same words as the strip: `3 When can it not use it?`). Strip: `3 When can it not use it?` is lit; the KV cache of the last shot stands behind it (the border: it comes with the question). MOVES: for each of the six rows in turn, thin beams come from the rows above and from itself, never from below (1, 2, 3, 4, 5, 6 beams), and the plates of that row appear; crossed-out beams come from below. NAMED BY: 'When can it not use the KV cache? A key and a value come from the token and all before it. Never from later ones.' `a token and all before it, never later`.",
  "Straight on.", "Six rising notes.", "A key and a value cannot depend on what comes later.")
b(("again", 1), "We change the last token. Not one number stored before it changes.",
  "·The flips to ·Her. MOVES: a scan light runs over the five rows above, plate by plate: nothing moves. NAMED BY: 'We change the last token. Not one number stored before it changes.' `not one changed`.",
  "Straight on.", "The scan, and nothing. Rest.", "A change at the end leaves the stored numbers as they are.")
b(("again", 2), "We change the first token, Alice to Anna. Now most numbers of every token change.",
  "Alice flips to Anna. MOVES: a wave goes down, row by row, and cells flip to new numbers. In the rabbit row: key 0.8 -2.1 -1.5 1.5 becomes 0.8 -2.1 -1.4 1.6, value -0.12 -0.11 0.22 0.08 becomes -0.12 -0.10 0.23 0.08. NAMED BY: 'Now most numbers of every token change.' `most numbers changed`.",
  "Straight on; the wave goes from top to bottom.", "A falling row of cracks in glass, small.", "A change at the start changes all that come after.")
b(("again", 3), "Same beginning: keep. Rabbit becomes fox: from the first change on, make again.",
  "The example: ·rabbit flips to ·fox (`·rabbit > ·fox`), the rows are those of `fox` in `data/rows.json` (key 0.9 -2.2 -1.9 1.5, value -0.18 -0.12 0.15 0.12; at the shown decimals the row of the period looks the same as before, the row of ·The differs). MOVES: one bright line in the wall at the place of the change, above ·fox: above it the glass of Alice, ·saw and ·a stays lit, at and below it dark; then the rows of fox, period and ·The are made again, with their new numbers. NAMED BY: 'The rule: same beginning, keep. Rabbit becomes fox: from the first change on, make again.'",
  "Straight on.", "Two notes.", "The rule with a real change: what stands before it is kept.")
b(("again", 4), "Back to the chapter. The same text: all keys and values are there. Only the last token asks again, with its query. The first word comes fast.",
  "**Not a still (critic 2).** From the page (the same text) the camera drops to the foot of the large shaft. MOVES: the wall goes down to a fifth of its light, all 2,742 reused rings are there and unlit except the one at the disc, which is bright. Its query, the ring of light of look 4, flies up the shaft; each ring flashes as it passes and stays; it comes back, the block `The` jumps out, and the **short bar** stands under the long one. NAMED BY: 'The same text: all keys and values are there. Only the last token asks again, with its query. The first word comes fast.' `same text: 1 token`.",
  "Match from the page to the shaft, at the foot.", "One ring of light up and back, one block click.", "All is kept, so only the query is made again, and the first word comes fast.")
b(("again", 5), "A small letter A, at the start.",
  "**The true scale** (set piece 9). The camera turns straight up: 2,743 rings of 28 drawers, 76,804 drawers of glass, the sky is a coin of light. Far above, at the rim, a round inset of the page: A turns into a (`Alice > alice`). Silence. NAMED BY: 'Now a small letter A, at the start.' The dark has not started yet.",
  "Straight up, held.", "Silence 0.8 s, then one low note.", "I see the first letter change.")
b(("again", 6), "Three tokens stay: the chat program puts them before our text.",
  "MOVES: three rings at the very top light up brighter and stay lit: they are the tokens of the chat program, in front of our text. NAMED BY: 'Three tokens stay: the chat program puts them before our text.' `first 3: from the chat program`.",
  "Straight up, close on the top of the shaft.", "Three soft notes.", "Three tokens stay, and I know who put them there.")
b(("again", 7), "All the other 2,740 must be made again, from the changed letter down. You see this as darkness. The long wait again.",
  "MOVES (set piece 9, second half): darkness starts **at** the ring of the changed letter (the fourth ring) and comes down ring by ring, like a blind, past the camera, 2,740 rings; the three above stay lit. NAMED BY: 'All the other 2,740 must be made again, from the changed letter down. You see this as darkness.' A long bar grows out of the frame again: `the long wait again`. The light in the plug then goes round the shaft again. `2,740 of 2,743 tokens`.",
  "Straight up, then the dark passes the camera; a small shake.", "A low drop, a wave of glass ticks that falls from far to near. Then the watch.", "One letter cost almost the whole cache.")
b(("again", 8), "What we take: same beginning, keep.",
  "RESULT and carry-over. MOVES: the bright line of the rule comes back on the wall of the small shaft for a moment and then rises out of the frame with the light. NAMED BY: 'What we take: same beginning, keep.' `same beginning: keep`.",
  "Back to the straight wall, then up.", "One bell.", "The rule goes on.")
b(("cost", 0), "Keeping costs memory. Our chat has 12 kilobytes of text.",
  "Evening blue. MOVES: the printed page lies alone in the dark meadow, as large as a hand; then a number is stamped beside it: `text: 12 kB`. NAMED BY: 'Keeping costs memory. Our chat has 12 kilobytes of text.' One number, and a rest.",
  "Macro on the page.", "One soft stamp.", "The text is small.")
b(("cost", 1), "This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes.",
  "**One token, then all.** First the sheet: 57,344 parts of glass (2 x 28 layers x 1,024), the numbers of **one token**: `one token: about 57,000 numbers`. Then MOVES: the glass of the shaft grows out of the ground beside the page until it is a needle of light higher than the page is wide: all tokens of **our chat**: `315 MB` next to `text: 12 kB`. NAMED BY: 'This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes.' The model's name `Qwen3-0.6B`.",
  "Out until the shaft is a glowing needle in the ground.", "One ring struck.", "The sheet is one token, the tower is all tokens of our chat.")
b(("cost", 2), "Each user with a different text needs its own KV cache. At most 250 such texts fit on an 80 gigabyte chip.",
  "MOVES (set piece 10, on '250'): a flight over the meadow at the blue hour; shafts fill with light one after the other, 250 of the same depth; at the edge a person in a coat with a page finds no place. NAMED BY: 'At most 250 such texts fit on an 80 gigabyte chip.' `80 GB chip: at most 250 texts`, `our calculation`.",
  "Flight over the meadow, then straight down.", "Glass lamps, a step, wind.", "Memory limits how many users.")
b(("cost", 3), "The KV cache is not learning. It is emptied later, and the model stays as it was.",
  "MOVES: the glass goes out, ring by ring from the foot (it is emptied); then a scan light runs over the graphite and nothing changes: `the model: not changed`, `not learning`. NAMED BY: 'The KV cache is not learning. It is emptied later, and the model stays as it was.'",
  "Table height at the rim.", "Glass that fades.", "It is working memory. Next week the model is the same.")
b(("cost", 4), "Now we can answer the riddle.",
  "Hand-over. MOVES: the watch and the page of the hook slide back into the light, with the answer line empty. NAMED BY: 'Now we can answer the riddle.'",
  "Pull back to the page at the rim.", "Ticks of the watch.", "The film comes back to its question.")
b(("recap", 0), "A new text: all keys and values are made. The long wait.",
  "**The three waits of the hook come back, one bar and one sentence each (critic 2).** Picture 1: all rings of the shaft are made, the light goes round, the **long bar** grows. Strip: part 1 lights. `new text: long wait`.",
  "Wide, straight on.", "The theme, first bar.", "A new text: all is made, long.")
b(("recap", 1), "The next word, or the same text: the KV cache kept them. The short wait.",
  "Picture 2: the same beginning, all rings stay lit, one ring at the disc is worked on, the **short bar** (as in again 4). Strip: part 2 lights. `next word, same text: kept`. In the rest the A: `Alice > alice` (recap.a).",
  "From the section up to the page.", "One ring, short bar.", "The next word and the same text: kept, short.")
b(("recap", 2), "Change the beginning, and the model starts again. The long wait.",
  "Picture 3: the first letter changes, darkness runs down the rings, all is made again, the **long bar** again: the three bars stand in one frame. Strip: part 3 lights. `changed beginning: long wait again`. Then **the last picture is the first one:** the watch on the page, daisies, morning, with the small a; the sentence stands under it: `Change the beginning, and the model starts again.` The second hand stops on 12. Then the end card.",
  "Macro, the same frame as 0:00.", "One last tick. Room.", "I can repeat it, and the three waits have their reason.")

T = {"hook": "The riddle", "look": "Step 1: look back", "keep": "Step 2: keep", "again": "Step 3: same beginning", "cost": "The cost", "recap": "The answer"}
o = ["# Storyboard", "", "Each time is from `timing.json` (voice af_heart, speed 1.0) and `data/labels.py`, which `data/check.py` turned into times. 1920 x 1080, sizes in px. The strip (44 px, top, from the end of the hook) and the captions do not count as words on the screen. `data/storyboard.py` writes this page.", "",
     "## The place", "",
     "A shaft in white chalk under a meadow, its wall is glass. Each token is one ring. Each ring has one drawer for each layer of the model. In a drawer lie the keys and the values of that token: rows of cells, warm for plus, cool for minus. The text goes down: the first token is at the rim, the newest one at the foot. The model is a plug of dark graphite with slots. It gives light when it runs. In a first pass all rings of the text stand there empty and it fills them together, layer by layer (the light goes round the shaft). After that it goes down one ring for each new token and leaves the ring behind. **In the steps its light is the only light that moves.** From script 10 on the voice says ring (one ring for one token, look 1), but never shaft or well: it says token, key, value, KV cache.", "",
     "**How the round wall becomes a flat table (condition of the showrunner).** The tiny model has 8 layers, so its shaft has **eight flat sides**, one for each layer. The camera stands on the axis and looks straight at the side of layer 6: a flat wall, 6 rows, each row one token. Nothing is unrolled or bent. The chat model has 28 layers, so its shaft has 28 sides and looks round. Each side of the tiny shaft holds 16 pairs of plates for each token (16 heads). The frame shows the pair of head 1, the others go on to the left and right, dim, out of focus.", "",
     "**The table, 1920 x 1080.** Rows of 118 px from y = 190, one for each token. Block with raised red letters x 60 to 330 (72 px). Key plate 360 to 860, four cells of 125 px, numbers 46 px, one decimal. Value plate 900 to 1440, four cells of 135 px, numbers 46 px, two decimals. Amber share bar 1500 to 1860 (no percent, only 96% at the rabbit bar). No score, no product. Values, scores and bars come one after the other, and what is not named is at a third of its light, so that one never reads more than one column. Numbers in `facts.json`: `worked.rows`, shown with one decimal for query, keys and scores (`key_paper`, `score_paper`), so that the sum is right on paper; the shares are the exact ones of the run (`share_shown`).", "",
     "**Light.** One disc of sky. Morning on the rim (hook), a sun patch that goes down the wall (look back, keep), noon to the foot (true scale), darkness from the top (the letter), evening blue in which only glass glows (cost), next morning (recap).", "",
     "**Series language.** Red raised letters are text, a dot is the space in front. Glass is the cache. Graphite with slots is the model. Amber is a share or a probability. No cobalt here: the film has no token IDs. A beam is as wide as its share.", "",
     "**Both model names** stand on the screen when their model runs: `Qwen3-0.6B` in the hook, keep 3 and again 4 to 6; `TinyStories-1M` in look 2 and keep 4 to 7. No bar has a length that one can read.", "",
     "**Set pieces and their new cues in script 8** (`setpieces.md` is of the director): 1 hook 0 'chapter one of Alice', hook 1 'The next'. 2 hook 3 'One letter changed'. 3 hook 4 'a memory'. 4 look 4 to 8 (look 5 the query goes to each key; look 6 the value comes back; look 7 the other queries; look 8 rabbit). 5 keep 1 ('for six', 'seven', 'eight', 'nine') and keep 2. 6 keep 4 ('then one, one, and one') and keep 5. 7 keep 6 ('2,743 tokens'). 8 keep 9 ('put in') to keep 11 ('fox'). 9 again 5 to 7 ('2,740'). 10 cost 2 ('250'). 11 is cut from the voice: the time stamp is in `under.md` only. 12 recap 0 to 2 (waits for all of them is not said any more; the last picture stays).", "",
     "**Rule for the director:** at each moment the largest and brightest thing is what the sentence says. The state of a step stays until the next state is there. No label leaves earlier than its time here. If a bar runs faster than real time, say so next to it.", ""]
seen = None
for x in c["beats"]:
    k = (x["scene"], x["beat"]); who, moves, cam, sound, knows = B[k]
    if x["scene"] != seen:
        seen = x["scene"]; s = c["film"]["scenes"][seen]
        o += [f"## {T[seen]} ({mm(s['start'])} to {mm(s['end'])}, {s['words']} words, {s['words a minute']} a minute with numbers as spoken)", ""]
    o += [f"### {seen} {x['beat']}, {x['at']} to {mm(x['end'])}", "", f"> {x['say']}", ""]
    lab = [l for l in c["labels"] if l["id"].split('.')[0] == seen and x["start"] - 0.45 <= l["on"] < x["end"] - 0.45]
    if lab: o += ["- **On the screen:** " + "; ".join(f"`{l['text']}` ({l['px']} px, {mm(l['on'])} to {mm(l['off'])})" for l in lab) + "."]
    o += [f"- **Who does what to what:** {who}", f"- **What moves:** {moves}", f"- **Camera:** {cam}", f"- **Sound:** {sound}", f"- **The viewer knows:** {knows}", ""]
open(F + "storyboard.md", "w").write("\n".join(o))
used = {l["id"] for x in c["beats"] for l in c["labels"] if l["id"].split('.')[0] == x["scene"] and x["start"] - 0.45 <= l["on"] < x["end"] - 0.45}
print("labels not placed:", [l["id"] for l in c["labels"] if l["id"] not in used], "beats:", len(B), len(c["beats"]))
