# The six questions of the teacher, and what in the film answers each

The questions are those of the panel (the file of the panel is not in git). The film does not contain them: other words, other numbers.

**1. Five words, each letter is one piece: which two neighbors are joined first, and why?** Answer: the pair that occurs most often in all words, not the most frequent word.
- Sentence (bpe 2, 2:58): "Count each pair of neighbors, side by side. E and R: five times. No other pair comes more often." Then (bpe 3, 3:07): "So join E and R."
- Sentence (bpe 7, 3:21): "join the most frequent neighbors, again and again".
- Picture: columns of cubes for each pair (e r 5, r r 4, r y 3, b e 2, four pairs 1). The five places light at one time. The most frequent word, berry, has b e with 2, so the trap is on the screen.

**2. A vocabulary with a few pieces and all letters, a word that was never seen: what does the model receive?** Answer: the numbers of the pieces.
- Sentence (bpe 10, 3:38): "A new word, strawberry: the tokenizer starts with letters, and repeats the same joins. Six tokens: S, T, R, A, W, berry. So six token IDs."
- Sentence (number 3, 1:17): "Only the token IDs go into the model: seven numbers for our sentence."
- Picture: the six rows of the tiny list light, and 19, 20, 18, 1, 23, 30 go to the six blocks and to the slot of the model.

**3. Why not whole words, why not letters?**
- Sentence (why 1, 2:33): "And one token for each whole word? Then each new word would have no token ID."
- Sentence (why 0, 2:25): "So why not always use one token for each letter? Then our sentence has 30 tokens, not seven: much more work."
- Picture: `strewnterry` finds no row (`no token ID`). 30 blocks leave the frame over 7 blocks.

**4. Does the model see the letters that I type (how many r)?**
- Sentence (number 3, 1:17): "Only the token IDs go into the model". Sentence (out 2, 1:44): "But to spell it, the model needs the letters. And this number has no letters in it."
- Sentence (out 3, 1:50): "It can spell strawberry only from what its training text taught it." Sentence (care 3, 4:27): "check an AI model when it spells or counts letters".
- Sentence (recap 1, 4:41): "For strawberry, the model got one number and no letters."
- Picture: ten empty sockets, and 72,600 fits into none. Then the test: 73 and 200 of 200.

**5. What is a token ID? Is 900 more than 12?**
- Sentence (number 1, 0:59): "The place of a token in the vocabulary is its token ID."
- Sentence (number 2, 1:09): "A token ID is only an address, like a house number: a higher number does not mean a bigger or better token."
- Picture: the row 72,600 slides out between Smoking and CMP. Two blocks of the same size, 13 and 72,600, with one line over both.

**6. The same message costs several times as much in a language with few texts: why?**
- Sentence (care 0, 4:00): "AI companies often set prices and limits in tokens."
- Sentence (care 2, 4:18): "One likely reason: Shan was rare in the counted text, so few of its pairs were joined. Its words stay in many small tokens." The counted text is named before (bpe 11, 3:51): "web pages, books, and much more".
- Picture: 33 and 376 blocks, more than 11 times. The word human is one block, the Shan word for human is eight.

## What the four cold readers asked, and where the answer is now

| Question | Answer in the film |
| --- | --- |
| Did it say the letters one by one? | 0:00: the real chat, and eleven letter blocks |
| Why does ChatGPT write strawberry without an error? | 1:27: for the whole word it picks one token ID |
| Why is my ChatGPT often right? | 1:45: larger models learned more spellings |
| Can a number mean anything? | number 4: it learned which ID comes next |
| Why do letters with spaces help, if they are numbers too? | 2:03: the model only had to repeat the letters |
| Where do spellings come from? | out 3: from its training text |
| What is the dot? | cut 1 and cut 3, the label |
| Which model has 72,600? | 0:56: "in this model", and the name on the screen |
| 30 tokens? | 2:16: "letter, space and symbol" |
| Where do all letters come from? | 3:31: "the letters of the alphabet [...] So any new word can be built" |
| When do the joins stop? Which tokens has ferry? | 3:23 |
| Who charges whom? | 4:01: "Companies often charge by the token" |
| An article with 33 tokens? | 4:10: "the same short text", and its name on the screen |

## Weak points that are left

- The answer to question 4 comes from "no letters in it" and "from memory". Counting has half a sentence and one picture (care 3, 4:27), and no reason of its own.
- Question 3: why a new word without a token ID is a problem is not said (the model cannot get it).
