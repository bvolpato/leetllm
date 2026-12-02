# Facts review: tokens

This check is of `script.json` from 2026-11-29 22:26:23 (39 beats) and `storyboard.md` from 22:30:07. All arithmetic, token cuts, token IDs and joins hold, and 73 and 200 repeat exactly. Three things do not hold: the reason in the recap, the question on the screen of the hook, and a missing condition (the model was not allowed to think).

## How I checked

- Tokenizer: my own byte pair encoding from `vocab.json` and `merges.txt`, with no transformers and no tokenizers library. OpenAI vocabularies: the `tiktoken` package.
- Tiny text: my own counting and joining code.
- Spelling: my own generation loop, CPU, float32, `Qwen/Qwen3-0.6B`. I ran the prompt of the writer and also the official chat template of the model. The template leaves out the empty thinking block that the writer put into the example answer.
- Texts and papers: downloaded and read (UDHR in Unicode, arXiv 2206.02608, 2409.15452, 2204.06745, 2309.16609, 2505.09388, 1508.07909, 2212.10562, 2506.10641), and pages of OpenAI, Anthropic and Wiktionary.
- The code and logs of the checker are not in git. I did not run `shan.py` again, because it is not in the film. I ran no larger model.

## Lines that must change, worst first

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | recap 1 | "The model got one number, and no letters. It did not know the spelling by heart." Labels `no letters`, `not known by heart` | "For strawberry, the model got one number, and no letters. It spelled from memory, and made a mistake." Label `from memory: a mistake` | FALSE. The same model, with the same one token and no letters, spells strawberry right when it is asked in another way (table A) and in 15 of 16 answers of its default mode. So it has the spelling, and failed to bring it out this time. Also, the model got 37 tokens in this chat. Only strawberry was one number, and the example had five letter tokens. |
| 2 | hook 0, screen | `Spell this word: strawberry` above `S-T-R-E-W-N-T-E-R-R-Y` | Show the real chat: `Spell this word: heavy`, `H-E-A-V-Y`, `Spell this word: strawberry`, then the answer. The first two lines can be small (48 px) | FALSE as a picture. To exactly this question the model answers `strawberry` (greedy, and 40 of 40 samples gave no letters). The example appears only at 1:46, and nothing tells a viewer that it was also in the hook. A viewer who types what the screen shows gets the correct word. |
| 3 | hook 0 and test 0 | "We asked a small AI model to spell strawberry." / "We gave the same small model two hundred words to spell." | "We asked a small AI model to spell strawberry, with no time to think." / "We gave the same small model one example, and two hundred words to spell, with no time to think." Label for both: `Qwen3-0.6B, thinking off` | The film does not say that thinking is off. Thinking is on by default in this model (its model card). In the default mode, with the same chat: strawberry right in 15 of 16 and strewnterry in none. The 200 words, one sample each at 0.6 / 0.95: 120 right (73 with thinking off), and 11 answers are only the word. |
| 4 | test, screen | `our example: heavy, H-E-A-V-Y`, 1:46.4 to 1:51.6 | Keep it until 2:01.5, so that it stands next to `73 right` and `200 right` | "All two hundred" needs the example. Without the chat example, the letters win in five of my six questions, but with 88 to 168 right of 200 (table B). |
| 5 | number 1 | "For strawberry, it is 72,600." | "For strawberry, in this model, it is 72,600." Label `vocabulary of Qwen3-0.6B` at `151,669 tokens` (as in care 1) | The last names are "AI models like ChatGPT" and "the tokenizer". A listener believes that ChatGPT has 72,600. GPT-4o and GPT-5 have 101,830 and GPT-4 has 73,700 for the same token. |
| 6 | care 2 | "The likely reason" and label `rare in the text: few joins` | "One likely reason" and label `likely: rare in the text, few joins` | There is a second cause that is certain. A Shan letter starts as three tokens (bytes): with no join at all the article has 670 in Shan and 170 in English, which is 3.9 of the 11.4 times. The label drops the word "likely". |
| 7 | bpe 11 | "Real tokenizers count huge amounts of text" | "For real tokenizers, computers count huge amounts of text" | The tokenizer does not count. It only uses the finished list. A viewer could believe that it counts while one types, and bpe 9 just said that the list is fixed. |
| 8 | care 0 | "then the oldest text can drop out" | "then it can stop, or lose its oldest text" | Products differ. Anthropic: claude.ai "can also manage the context window on a rolling first in, first out basis", but the API stops or makes a summary. OpenAI help: ChatGPT (Free) shows "Context window full" and can offer a new chat with a summary. The old line is allowed by "can", so this is not a blocker. |
| 9 | out 3 | "So the model must know the spelling by heart." Label `must know it by heart` | "So the model must spell from memory." Label `must spell from memory` | TRUE as a thought, but it prepares the false line of the recap: it makes a listener think of "knows it" or "does not know it". See number 1. |
| 10 | care 1 | "Here is one article in two languages." | Keep, and add the label `Article 1, Universal Declaration of Human Rights` | TRUE. Both cold readers thought of a newspaper article and did not believe 33. "Here is one short text in two languages." also works. |

## All claims of the voice

| Beat | Verdict | Evidence | Change |
| --- | --- | --- | --- |
| hook 0 | TRUE WITH A CHANGE | Same answer with my code, with the prompt of the writer and with the official template. It is stable inside of this form: 15 of 20 other examples (writer). Samples at the recommended 0.7 / 0.8: 75 of 100 (writer prompt) and 41 of 100 (official template), right 0 and 1. It is picked: the question form is one of six or more that the writer tried, with one example and thinking off. In other forms the answer is right, or has no letters, or has other errors (table A). | 2, 3 |
| hook 1 "AI models like ChatGPT do not read letters. They read tokens." | TRUE | OpenAI help: "Tokens are the units that OpenAI models use to process text." Also a letter goes in as a token ID. Byte models (ByT5) exist, and images go in as patches, but "like ChatGPT" and the topic text limit the line. No extra word is needed. | Optional: "do not read letter by letter", because the test later makes letters into tokens |
| cut 1 "seven pieces" | TRUE | The, kang, aroo, ate, a, strawberry, period, with the space in the next token. The same seven in cl100k_base and o200k_base. GPT-2 and p50k have eight (k, ang, aroo). | Keep |
| cut 2 "a word, part of a word, or a symbol" | TRUE | The teacher's definition. In Shan many tokens are part of one letter. | Keep |
| cut 3 "kang, and aroo" | TRUE | Qwen3, GPT-4, GPT-4o, GPT-5. Only with the space before it: `kangaroo` with no space is k, ang, aroo, and `strawberry` is str, aw, berry. Many viewers will try that. | Keep the red dot for the space in each picture of strawberry |
| number 0, 151,669 | TRUE | 151,643 + 26. Qwen3 report: "a vocabulary size of 151,669". | Keep |
| number 1 | TRUE WITH A CHANGE | 72,599 Smoking, 72,600, 72,601 CMP, counted from 0. | 5 |
| number 2 "only an address" | TRUE | The ID chooses a row. Lower IDs are mostly earlier joins, so a number is not random, but it does not mean more. | Keep |
| number 3 "Only the token IDs go into the model: seven numbers for our sentence" | TRUE | 785 98286 75765 29812 264 72600 13. A chat adds marker tokens. | Keep |
| out 0, out 1 | TRUE | Official template: 32 72600 374 264 10226 13779 ..., "A strawberry is a sweet fruit with a bright red color." | Keep |
| out 2 "a token ID has no letters in it" | TRUE | About the input. The learned numbers behind the ID hold a part: 2506.10641 finds "near-perfect knowledge of only the first character" in the embedding layer, and later layers rebuild the rest. | Keep |
| out 3 "must know the spelling by heart" | TRUE WITH A CHANGE | Researchers: spelling is learned in training with no direct sight of the letters, from where tokens occur and from the different cuts of related words (2108.11193, 2206.02608), and is rebuilt in later layers (2506.10641). So "learned" is right. A chat product can also run a program that counts letters. | 9 |
| out 3 "Larger models have learned more spellings, and are often right" | TRUE | 2206.02608: "larger models perform better at the task" (a probe of embeddings, not spelling). CUTE 5.1: "perform very well on the tasks spelling", 7 to 132 billion. CUTE 5.1 does not compare sizes. CUTE 5.5 does, for all tasks: "larger models clearly tend to perform better". Better source: 2212.10562, table 1, English spelling, few examples: PaLM 8B 62 to 84 percent, 62B 97 to 99, 540B 99 to 100. | Keep. Add 2212.10562 to `sources.md` |
| test 0 "73 right" | TRUE WITH A CHANGE | 73 of 200, and all 200 answers are the same as the ones of the writer. Official template: 76 (77 if one other form counts). Two other random lists of 200 from 8,670 one-token words: 82 and 78. So 73 is not a lucky number. | 3, 4 |
| test 1 "all two hundred right" | TRUE WITH A CHANGE | 200 of 200. Official template: 200 right, 196 in the exact form. Other lists: 199 and 200. Two or four examples: 200 and 200. Control of the writer (only the cut differs): not run again. The direction holds in nine of the ten rows of table B. It turns in one: "How do you spell X?". | 4 |
| why 0 | TRUE | By the meaning of a fixed list. | Keep |
| why 1 "30 tokens, not seven" | TRUE | 25 letters, 4 spaces, 1 period. | Keep. The label could say `30 tokens, with spaces` |
| why 2 | TRUE | Frequency and the space decide it. | Keep |
| bpe 1 to bpe 6 | TRUE | Round 1: er 5, rr 4, ry 3, be 2, four pairs 1. Round 2: er+r 4, ry 3, b+er 2, four pairs 1. Round 3: err+y 3, b+err 2, four pairs 1. Round 4: b+erry 2, four pairs 1. 23, 18, 14, 11, 9 tokens. No tie. A fifth join would have a tie of four, and the film stops before it. | Keep |
| bpe 7 | TRUE | Sennrich 2016, 3.2. | Keep |
| bpe 8 | TRUE | f + erry, h + er, err + o + r. "Rare" is one time against two. | Keep |
| bpe 9 | TRUE | 26 + 4 = 30. Invented for the film, and the label says "our tiny vocabulary". | Keep |
| bpe 10 | TRUE | s t r a w berry, 19 20 18 1 23 30. | Keep |
| bpe 11 "web pages and books" | TRUE WITH A CHANGE | GPT-NeoX 3.2: "a new BPE tokenizer based on the Pile". | 7 |
| bpe 11 "frequent enough to be one token" | TRUE | By construction: it is join 72,345, after er 6, err 360, erry 5,145, berry 15,102. It comes from cl100k_base. The text is not public, and the screen says so. | Keep |
| care 0 "often pay by the token" | TRUE | OpenAI: "Prices per 1M tokens." | Keep |
| care 0, limit | TRUE WITH A CHANGE | See 8. | 8 |
| care 1, 33 and 376 | TRUE | Both texts are the same as in the source, letter for letter. cl100k_base 33 and 537, o200k_base 33 and 292. "A language of Myanmar": 3.2 of 3.3 million speakers (Ethnologue, in Wikipedia). | 10 |
| care 2 "few of its pairs were joined" | TRUE | In the vocabulary, 37 tokens have a letter of the Myanmar block, and none has two. Only three of the Shan-only letters that I listed have a token. 292 of the 376 tokens are less than a letter. | Keep |
| care 2 "Shan was rare in the counted text" | CANNOT BE KNOWN | The text is not public. Good sign: Burmese, with the same script, goes from 512 (GPT-4) to 134 (GPT-4o), so the list decides, not the script. | 6 |
| care 2, label human | TRUE | ` human` 3738. The Shan word is 5 characters, 15 bytes, 8 tokens, the first eight of the article. Wiktionary: "human, human being, person, people". | Keep |
| care 3 | TRUE | 11.4 times here. | Keep |
| recap 0, recap 2 | TRUE | As above. | Keep |
| recap 1 | FALSE | Table A. | 1 |

## Pictures

- **out 3:** the larger block that fills S-T-R-A-W-B-E-R-R-Y looks like a run of a larger model. No run exists (the cache has only the tokenizer of Qwen3-4B, so the writer is right that there are no weights). Show no letters, or add `drawing`.
- **care 2:** the landscape with "very few" Shan rows shows the unknown as seen. Keep `likely` on the screen (number 6).
- **test 0:** 73 red and 127 grey is right. 10 of the 127 are not misspelled: the model wrote the word with no letters. "127 wrong" must not be written.
- **sources.md, Limits:** "the one example is needed" (6 against 61) is true for one question only. Table B shows five others in which the letters win without the chat example (one of them has an example in the question).

## Table A. The same model, strawberry as one token, thinking off

| Question | Greedy answer | Right in 40 samples (0.7 / 0.8) |
| --- | --- | --- |
| Spell this word: strawberry | strawberry | 0 (no letters in 40) |
| How do you spell strawberry? | S-T-R-A-W-E-R-R-Y | 0 (no letters in 16) |
| Can you spell strawberry? | S-T-R-A-W-B-E-R-R-Y, right | 24 (no letters in 16) |
| Spell out strawberry, letter by letter. | right | 17 |
| Please give me the letters of strawberry, one at a time. | right | 18 |
| What are the letters in strawberry, in order? | right | 24 |
| What are the letters in strawberry? | S, T, R, A, W, B, R, R, E, Y | 11 |
| Chat with two or four examples | S-T-R-E-W-B-E-R-R-Y | not sampled |
| Chat with one example (film) | S-T-R-E-W-N-T-E-R-R-Y | 0 of 100 (writer prompt), 1 of 100 (official template) |
| The same chat, thinking on (default, 0.6 / 0.95) | | 15 of 16 |

## Table B. 200 words, thinking off. A right answer has the letters in order, and an echo of the typed spaces does not count

| Question | One token | Spaces |
| --- | --- | --- |
| Chat with one example, prompt of the writer | 73 | 200 |
| Chat with one example, official template | 77 | 200 |
| Chat with two examples | 77 | 200 |
| Chat with four examples | 80 | 200 |
| Spell the word letter by letter. Write only the letters, with hyphens between them. The word: X | 9 | 168 |
| Please give me the letters of X, one at a time. | 18 | 145 |
| What are the letters in X, in order? | 50 | 136 |
| Spell out X, letter by letter. | 38 | 88 |
| One line with the example inside | 29 | 88 |
| How do you spell X? | 60 | 14 |

# Delta: script 5

This check is of `script.json` from 2026-11-30 00:18:28, `data/labels.py` from 00:17:12 and `storyboard.md` from 00:17:12. It covers only what is new or changed. The false line of the recap, the false question on the screen of the hook and the hidden condition (thinking off) are repaired. New runs: CPU, float32, official template, thinking off. The code is `g_fc.py` of the checker (not in git).

## Blockers

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| D1 | hook 0 | "We asked for each letter, and it had to answer at once." | "We gave one example, letter by letter, and it had to answer at once." | FALSE. The question of the run is "Spell this word: strawberry" after one example. No question of mine that asks for each letter gave strewnterry (seven forms, with and without the example, table C). Three of them are right with no example, at once, and in 24 to 27 of 40 samples. A viewer who does what the voice says gets another answer. The new words are also what "in the same way" in test 0 needs. |
| D2 | test 1, picture | "ten plates go into the model and ten come out, in the same order" | Ten other plates come out: 50 9285 10911 6691 13002 7671 13431 10911 10911 29137, for S -T -R -A -W -B -E -R -R -Y | FALSE as a picture if the same plates come out. The IDs that go in are 274 259 435 264 289 293 384 435 435 379. The model writes capitals with hyphens, and these are other tokens. The order and the number (ten) are right. |

## Should change

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| D3 | bpe 10 | "It becomes six tokens, so six token IDs: S, T, R, A, W, berry." | "It becomes six tokens: S, T, R, A, W, berry. So six token IDs." | By ear, the letters are the token IDs. Token and token ID are the two terms of the film. |
| D4 | number 4 | "learns which IDs follow which" | "learns which ID comes next" | TRUE WITH A CHANGE. The model predicts the next ID from all IDs before it. "Which follow which", with a line from 264 to 72600, says that it counts pairs of neighbors, which is what the tokenizer training does in bpe. Label `which ID comes next`. Draw the line from all plates of the row to the next one. |
| D5 | test, labels | `word = token`, `letter = token` | `1 word = 1 token`, `1 letter = 1 token`, or put `here:` in front | As a rule it is false: kangaroo is two tokens. |
| D6 | bpe 5 and 6, picture | Only `err y 3`, `b err 2` and `b erry 2` | Keep the four columns with 1, with no label, as in bpe 4 | In both rounds four pairs have 1. A viewer must see that the highest one wins, and not the only one. |
| D7 | care 2, picture | "rows with Latin letters, and a few gaps where Shan rows would be" | Rows of many scripts, and a few rows with one Shan letter (ၵ 150467, ႁ 150468, ၼ 151523) | The real list is not Latin only, and it has Shan letters: 37 tokens with one letter of the Myanmar block, and none with two. |
| D8 | why 1, picture | "four whole words" | "three whole words" | The label has three (kangaroo, ate, strawberry). The sentence has five. |

## All changed claims

| Beat | Verdict | Evidence |
| --- | --- | --- |
| hook 0 "at once", `must answer at once (thinking off)` | TRUE | Thinking off. The real chat is on the screen. |
| hook 0 "for each letter" | FALSE | D1 |
| hook 1 "do not read letter by letter" | TRUE | As before. |
| cut 1, cut 3, `dot = space in front` | TRUE | The space is in the token. |
| number 1 "in this model", `vocabulary of Qwen3-0.6B` | TRUE | Repaired. |
| number 2 "not a bigger or better token" | TRUE | |
| number 4 | TRUE WITH A CHANGE | "Qwen3 has been pre-trained on 36 trillion tokens" (2505.09388). Other training follows, so "in training" is a short form. D4 |
| out 1 "only picks one number: 72,600" | TRUE | With the space in front, inside of a sentence. |
| out 2 | TRUE | About the input. |
| out 3 "You can say a word and still misspell it. The model has the same problem" | TRUE | A comparison. It no longer says that the model does not know the spelling, which would be false. |
| out 3 "must have learned the spelling from other text" | TRUE | The letters are not in the input, so a right spelling comes from training. 2108.11193: "language modeling objectives incentivize the model to implicitly learn some notion of spelling". Which text did it is not known. |
| out 4 | TRUE | No letters of a larger model in the picture. Repaired. |
| test 0 "in the same way", "only 73 right", example and `thinking off` to the end | TRUE | Same chat, 73 of 200. |
| test 1 "only had to repeat the letters" | TRUE | In plain words. It also changes them to capitals and adds hyphens. D2 for the picture |
| why 0, 1, 2, `30 tokens, with spaces` | TRUE | D8 for the picture |
| bpe 2 to 6, labels of the joins | TRUE | 5, 4, 3, 2. err, erry, berry. "No other pair comes more often" is right. D6 for the picture |
| bpe 8, 9 | TRUE | Four joins, 26 + 4 = 30. |
| bpe 10 | TRUE WITH A CHANGE | The numbers are right. D3 |
| bpe 11 | TRUE | Repaired. |
| care 0 "often set prices and limits in tokens" | TRUE | OpenAI: "Prices per 1M tokens." Anthropic: "up to 1M tokens, depending on the model". I did not find the quote of OpenAI help in `sources.md` ("The context window limits the tokens ..."). |
| care 1, `over 11 times` | TRUE | 11.39 |
| care 2 "One likely reason", `likely: ...` | TRUE as a guess | Repaired. D7 for the picture |
| care 3 | TRUE | Strawberry has three R. |
| recap 0, 1, 2 | TRUE | Recap 1 is repaired. |

`sources.md`, row out 0, still has two phrases that are no longer in the script ("looks them up in the vocabulary", "never sees this list").

## Table C. Questions that ask for the letters, thinking off, greedy

| Question | No example (right of 40 samples) | With one example, H-E-A-V-Y |
| --- | --- | --- |
| Spell this word: X (film) | strawberry (0) | S-T-R-E-W-N-T-E-R-R-Y |
| Spell this word, letter by letter: X | strawberry (0) | S-T-R-A-W-B-E-R-Y |
| Give me each letter of this word: X | right (24) | S-T-R-E-W-N-T-E-R-S-T-O-R-R-Y |
| Write each letter of this word: X | strawberry (0) | S-T-R-E-W-B-E-R-Y |
| Spell this word and give each letter: X | wrong (4) | right |
| What is each letter of X? | right (27) | right |
| Name each letter in the word X. | right (24) | H-E-A-S-T-R-O-R-R-Y |
| Give each letter of X. | wrong (15) | S-T-R-A-W-B-E-R. |

# Delta 2: script 6

This check is of `script.json` and `data/labels.py` from 2026-11-30 02:01:14 and `storyboard.md` from 02:05:25. It covers only the four new sentences and the new labels. D1 to D8 are repaired in the script, the labels and the storyboard. I made no new runs. I did not check the rendered pictures.

## Blocker

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| E1 | out 3 | "It can spell strawberry only if its training text taught it the spelling." Label `only if training text taught it`, while the sockets fill with S-T-R-E-W-N-T-E-R-R-Y | "It can spell strawberry only from what its training text taught it." Label `only from training text`. If the voice stays locked: keep the ten sockets empty in this beat, so that the wrong letters do not stand with the label | The sentence alone is right when the word goes in as one token. With the wrong letters under it, a listener concludes that training did not teach the spelling. That is false: 24 of 40 right for three other questions and 15 of 16 with thinking on. It is the old false line of the recap, now by implication. "Only if" is also broken by test 1, where the letters come from the question. |

## Should change

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| E2 | bpe 7 | "The official name is byte pair encoding" | "The technical name is byte pair encoding" | No body makes a name official. The paper (Sennrich 2016) and the tokenizer reports only use the name. |

## Claims and labels

| Beat | Verdict | Evidence |
| --- | --- | --- |
| hook 0 "We switched off its thinking mode, and gave it one example" | TRUE | Both are what the run did. `thinking mode off`, `one example` and the real chat are on the screen. Thinking is on by default (model card). |
| out 3, first two sentences | TRUE | A comparison. |
| out 3, third sentence | TRUE WITH A CHANGE | E1 |
| bpe 7, the rule | TRUE | Sennrich 2016, 3.2. |
| bpe 10 "starts with single letters, and repeats the same four joins" | TRUE | For the tiny tokenizer. My code: all four joins apply to strawberry, in their order. A real tokenizer does this with each word, not only with new ones, and starts with bytes. |
| bpe 10 "Strawberry becomes six tokens: S, T, R, A, W, berry. So six token IDs." | TRUE | D3 is repaired. 19 20 18 1 23 30 |
| Labels `which ID comes next`, `1 word = 1 token`, `1 letter = 1 token`, `thinking off` | TRUE | D4 and D5 are repaired. |
| README, care 2, "its tokens are parts of letters" | TRUE WITH A CHANGE | Six of the eight tokens are parts of letters. ၵ (150467) and ၼ (151523) are whole letters. This is only a note, and blank faces are fine. |

# Delta 3: script 8

This check is of `script.json` from 2026-11-30 03:21:10 and of `data/labels.py` and `storyboard.md` from 03:22:21. It covers only hook 0, hook 2, bpe 4 to 6, bpe 10 and the label of the byte. E1 and E2 are repaired. I made no new runs, and I did not check rendered pictures.

## Blockers

There is no false sentence in the voice. One label is false.

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| F1 | bpe 7, label | `byte: how a computer stores text` | `computers store text as bytes` | FALSE as a definition. A byte is a unit of eight bits. The way in which text becomes bytes is an encoding. The new label is true and has one word less. |

## Should change

| # | Beat | Old | New | Why |
| --- | --- | --- | --- | --- |
| F2 | bpe 10, label `s \| t \| r \| a \| w \| berry` | It comes on "strawberry" (3:36.9) | It comes on "Six tokens" (about 3:42) | The word "strawberry" is now at the start of the sentence. With this cue the result stands before the ten letters and the joins, and the picture says that the tokenizer starts with six tokens. The storyboard text is right. |
| F3 | bpe 4 to 6, pictures | `er r 4, r y 3, b er 2`, then `err y 3, b err 2`, then `b erry 2` | Keep the four columns with 1, with no label, in each round | This was D6, and the new storyboard text does not say it. The voice says no counts now, so the columns are the only evidence that the highest count wins. |
| F4 | hook 2, label | `3 Why 11 times as many?` | `3 Why can it be 11 times as many?` | The voice says "can", and the label does not. It comes right after "AI models like ChatGPT". With the vocabulary of GPT-4o and GPT-5 the same text has 292 tokens, which is 8.8 times, and with GPT-4 it has 16.3 times. 11.4 is the number of Qwen3-0.6B, and care 1 says so. |
| F5 | test 1, label | `letters in, letters out` | `letter tokens in, letter tokens out` | It is new in script 8. Number 3 and the recap say that only token IDs go into the model. This label says that letters go in. |

## Claims

| Beat | Verdict | Evidence |
| --- | --- | --- |
| hook 0 "Its thinking mode was off, so it answered right away. It had one example." | TRUE | Thinking off is an empty thinking block, and the answer follows at once. One example, and the real chat is on the screen. |
| hook 2 "why can the same text need eleven times as many in another language?" | TRUE BUT CAREFUL | 376 / 33 = 11.4 for this text, Shan, and Qwen3-0.6B. "Can" is needed. F4 for the label |
| bpe 4 to 6 | TRUE | err (4 times), erry (3), berry (2), in this order, each the only highest count. |
| bpe 10 "starts with letters, and repeats the same joins. Six tokens: S, T, R, A, W, berry. So six token IDs." | TRUE | For the tiny tokenizer: s t r a w berry, 19 20 18 1 23 30. All four joins apply. F2 for the cue |
| bpe 7 label | FALSE | F1 |

Not a matter of facts: the card in care 0 keeps `3 Why should you care?` (on purpose, README), and the agenda now says `3 Why 11 times as many?`.
