# Tokens: what an AI model reads

Lesson: tokenization-bpe-wordpiece-sentencepiece. Length 4:58 with the end card (the voice ends at 4:52). 41 beats, 136 words a minute with the rests. Eighth script, locked, after four cold readers (7, 7, 8, 7.5; 6 of 6 each), the fact check, and two panels on the animatic (8, 8, 8; 8, 8, 8.5; on the draft 8.5, 8, 8 and then 8, 8; 6 of 6 each).

## In one sentence

An AI model does not read letters: a tokenizer cuts text into tokens, each token has a number, its token ID, and only the token IDs go into the model and come out of it.

## The viewer

A curious person who uses ChatGPT, never studied AI, and thinks that the model sees the letters that one types. This person also knows that ChatGPT writes "strawberry" without an error, so the film must say how this fits.

## The question and the answer

A small AI model spelled strawberry: S-T-R-E-W-N-T-E-R-R-Y. Its thinking mode was off, so it answered right away. It had one example. Why? Three questions in this order: what is a token, who makes the tokens, why should you care. At the end: for strawberry the model got one number and no letters. It spelled from memory, and made a mistake.

## The way

| Part | Time | What happens | Term |
| --- | --- | --- | --- |
| Hook | 0:00 | The real chat and the wrong spelling. The name of the topic: tokens. Three questions | |
| 1, cut | 0:21 | One sentence, seven tokens | tokenizer, token |
| 1, number | 0:46 | The list, the place in the list (an address, like a house number), seven numbers for the model, and what the model learns from such numbers | vocabulary, token ID |
| Out | 1:23 | The model answers with token IDs. To write strawberry it picks one. To spell it, it needs letters that the number does not have. Larger models learned more | |
| Test | 1:57 | 200 words, 73 right. With spaces between the letters, 200 right | |
| Why tokens | 2:17 | Not letters (too many). Not whole words (a new word has no token ID) | |
| 2, who makes them | 2:38 | Five words, four joins, each with its count, then the name. Where it stops. Strawberry, a new word. Real text | byte pair encoding |
| 3, why care | 3:58 | Price, limit, 33 and 376, what to do | |
| Recap | 4:33 | The path, the answer, the last line | |

**One worked example.** The sentence "The kangaroo ate a strawberry." goes from text to seven token IDs. Its word `strawberry` is in each part: it is misspelled in the hook, it is token ID 72,600, it comes out of the model as one token ID, it is opened into letters in the test, and it is cut by hand with our tiny vocabulary into s, t, r, a, w, berry (19, 20, 18, 1, 23, 30).

**The tiny text** is berry, berry, ferry, her, error. Each of the four rounds has one highest count and no tie: 5, 4, 3, 2. The four joins (er, err, erry, berry) are also in the real list of Qwen3-0.6B, in the same order.

**The evidence.** A chat that everybody can type. As one token, strawberry is wrong with 21 of 21 examples. With a space between the letters it is right with 21 of 21. Over 200 words: 73 and 200 right. This is the turn at 2:14: silence, then the whole tray turns red.

**Comparison:** one, for one sentence: you can say a word and still misspell it. "Like a house number" is four words that explain "address", and no picture of a house.

## Place, light, color

One bright room, white plaster, daylight from a large window at the left. The day goes by: low light in the hook, high light in the test and in part 3, low light again in the recap. Part 2 starts again in the early morning, because it happens before the model exists.

**Strawberry red** is text, for a person. **Cobalt blue** is a token ID, for the model. Graphite is the rest: the model, the counts, the questions. No film of the series has this pair, and it reads for people who do not see red and green.

Things: tokens are porcelain blocks with raised red letters and a blue front edge with the token ID. The tokenizer is a slim steel gate: it cuts text into tokens, and in the other direction it turns token IDs into text. The vocabulary is a white rack of rows that goes to the horizon. The model is a graphite block with a slot on each side. Counts are columns of graphite cubes. All of it stands on one table.

## Pictures to frame

1. 0:15 TOKENS in the first full light.
2. 0:30 The bar parts in seven, and light falls through the gaps.
3. 0:54 The rack to the horizon, with the row 72,600 out.
4. 1:16 Blue rows of numbers run into the stone, and 1:25 blue plates become red words in the gate.
5. 2:14 The tray of 200 turns red.
6. 3:51 The five rows of the tiny text become a landscape of letters.
7. 4:11 The wall of 376 blocks under the row of 33.
8. 4:49 Half red letters, half the blue number.

## Sound

Warm and light: felt piano and marimba, a soft pulse from 0:21. A ceramic click for each cut, a stamp for each ID plate, a magnetic snap for each join, a tick for each cube that is counted. Silence before 200 right, then the fullest chord. The bed is 8 to 12 LU under the voice. The last word has only the room.

## What the viewer believes first, and when it breaks

- "It reads what I type": 0:10.
- "A token is a word": 0:42, kangaroo is two tokens.
- "A large number means more": 1:03. "A number means nothing": 1:16.
- "But ChatGPT writes strawberry": 1:30, that is one number.
- "It always fails": 1:52 and 2:03, larger models are often right, and 73 were right.
- "People choose the tokens": 2:40. People choose only how many joins: 3:28.
- "A language with many tokens is a hard language": 4:16.

## Left out on purpose

WordPiece, Unigram, SentencePiece, Unicode, bytes (the name is said, and after the example), the row of learned numbers behind a token ID (step 5 of `teacher.json`: it belongs to the film about embeddings), the join numbers (72,345 next to 72,600 looked like an error), the test with one page of Shan (two readers were lost in it: it stays in `data/shan.py` as the reason to say "likely").

## Poster

The block `strawberry` from the front: red letters, blue edge 72,600. Three words: IT READS THIS.
