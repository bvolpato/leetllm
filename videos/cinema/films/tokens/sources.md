# Sources

The small model of the film is `Qwen/Qwen3-0.6B`, an open model, in the mode that answers at once (no thinking). All runs: 2026-11-29, on a laptop. Web pages and papers: read on the same day. "Lesson article" is the edition of commit `2424373f` of this repository. The lesson has changed since, and the sentences in quotation marks are not in the present edition.

## Each line of the script

| Line | Run or source | What it gives |
| --- | --- | --- |
| hook 0 "spelled strawberry like this: strewnterry. Its thinking mode was off, so it answered right away. It had one example" | `spell.json` strawberry.whole, `facts-review.md` | `S-T-R-E-W-N-T-E-R-R-Y`. The thinking mode of the model is on by default. The film shows the real chat: the example (heavy, H-E-A-V-Y, written by us) and the question. With 20 other examples the spelling is wrong 20 times, and 15 of them are strewnterry. The checker got the same answer with his own loop, also with the official template of the chat. Other questions give other answers: table A |
| hook 1 "do not read letter by letter. They read tokens" | Lesson article, OpenAI | "a tokenizer slices that text into discrete pieces and assigns each piece an integer ID". "Tokens are the units that OpenAI models use to process text" (help article 4936856) |
| hook 2 "why can the same text need eleven times as many in another language" | `tokens.json` languages | 376 of 33 tokens is 11.4 times for this text and this vocabulary (GPT-4: 16, GPT-4o: 9). "Can": it is true of our text, and not of each language. The label is `3 Why 11 times as many?` |
| cut 1 to 3, the seven tokens | `tokens.json` sentence | `The`, ` kang`, `aroo`, ` ate`, ` a`, ` strawberry`, `.`. The space is in the token after it. The vocabularies of GPT-4 (cl100k_base) and of GPT-4o and GPT-5 (o200k_base) cut this sentence into the same seven tokens, with other IDs |
| number 0 "a fixed list", 151,669 | `tokens.json` vocabulary | 256 bytes, 151,387 joins, 26 added. Qwen3 report (arXiv 2505.09388): "with a vocabulary size of 151,669" |
| number 1 "For strawberry, in this model, it is 72,600" | `tokens.json` | ` strawberry` with the space before it is one token. The place counts from 0. 72,599 is ` Smoking`, 72,601 is ` CMP` |
| number 2 "only an address", "not a bigger or better token" | Lesson article, `tokens.json` | "An ID is a model-local vocabulary index: it selects a row of a learned embedding table". 13 is the period. The same token ` strawberry` has ID 73,700 in cl100k_base and 101,830 in o200k_base |
| number 3 "Only the token IDs go into the model" | Lesson article | As above. A chat also adds tokens for the turns. A model for pictures gets pictures too |
| number 4 "reads huge amounts of text as token IDs, and learns which IDs follow which" | Qwen3 report (arXiv 2505.09388), Itzhak and Levy 2022 | "36 trillion tokens" of pre-training text. The standard task of a language model is to predict the next token. "language modeling objectives incentivize the model to implicitly learn some notion of spelling" |
| out 0 "answers with token IDs, too. The tokenizer turns them back into text" | `spell.json` writes it, lesson article | The model gives 32, 72600, 374, 264, 10226, 13779, ... The tokenizer gives "A strawberry is a sweet fruit with a bright red color." |
| out 1 "only picks one number: 72,600" | `spell.json` writes it | 72600 is in the answer "A strawberry is a sweet fruit with a bright red color." |
| out 2 "this number has no letters in it" | `tokens.json`, `spell.json` | The word goes in as `[72600]`. About the input: the learned numbers behind the ID hold a part of the spelling (arXiv 2506.10641, read by the checker: "near-perfect knowledge of only the first character" in the embedding layer) |
| out 3 "You can say a word and still misspell it. The model has the same problem" | Comparison | The wish was "and not know how to spell it". The fact check says that the model has the spelling (it is right when it is asked in other ways: table A), so the film says "still misspell it" |
| out 3 "It can spell strawberry only from what its training text taught it" | Itzhak and Levy 2022 (arXiv 2108.11193), Kaushal and Mahowald 2022 (arXiv 2206.02608) | "models learn the internal character composition of whole word and subword tokens to a surprising extent, without ever seeing the characters coupled with the tokens". The second paper: "this knowledge is acquired through multiple phenomena", such as "natural variability in the tokenization of related strings". When the word goes in as one token, a right spelling can come only from training. How our model learned the spellings of its 73 words was not tested |
| out 4 "Larger models learned more spellings, and are often right" | Liu 2023 (arXiv 2212.10562), table 1. Kaushal and Mahowald 2022. Edman 2024, CUTE (arXiv 2409.15452), 5.1 and 5.5 | Spelling of English words, few examples: PaLM with 8 billion parameters 62 to 84 percent for frequent words, with 62 billion 97 to 99, with 540 billion 99 to 100. "in general, larger models perform better at the task" (a probe). "The models perform very well on the tasks spelling" (7 to 132 billion; ours has 0.6). I ran no larger model, and the picture shows no letters of one |
| test 0 "in the same way", "only 73 right" | `spell.json` right.whole | 73 of 200 words that are one token. CPU, float32, one question at a time. The checker: the same 200 answers; official template 76 or 77; two other lists of 200: 82 and 78. Ten of the other 127 answers have no letters at all, so the film does not say that 127 are wrong |
| test 1 "only had to repeat the letters: all two hundred right" | `spell.json` right.spaces | `s t r a w b e r r y`: the tokenizer gives ten tokens (asserted for 201 words). 200 of 200. The checker: 200, and 199 and 200 with other lists. Control, in which the text is the same and only the cut differs: 200 of 200. Other questions: table B |
| why 1 (words) | Lesson article | "Any rare word [...] that didn't appear in a fixed word dictionary can't be represented directly" |
| why 0 (letters) "30 tokens, not seven" | `tokens.json` | 25 letters, 4 spaces, 1 period. "Much more work": lesson article, the cost of attention grows with the length |
| why 2 | Lesson article | "High-frequency strings [...] can remain single, compact tokens. Rare, technical, or inflected words can decompose" |
| bpe 1 to bpe 6 | `tiny.json` | 5, 4, 3, 2, no tie in any round. 23, 18, 14, 11, 9 tokens. Pairs inside of words only, as in the real tokenizers, which cut the text at the words first |
| bpe 7, name and rule (label `byte: how a computer stores text`, not said) | Sennrich 2016 (arXiv 1508.07909), 3.2 | "We iteratively count all symbol pairs and replace each occurrence of the most frequent pair" |
| bpe 8 "People choose how many joins" | Sennrich 2016, lesson article | "Repeat until reaching the requested vocabulary size or a stopping condition" |
| bpe 9 "the alphabet, and our four joined tokens" | `tiny.json` vocabulary | Our tiny vocabulary: a = 1 to z = 26, then the four joins. Invented for the film, and the rack has a plate that says so. A real one starts with the 256 bytes, also when a byte is not in the text |
| bpe 10 | `tiny.json` new word | s, t, r, a, w, berry, with 19, 20, 18, 1, 23, 30 |
| bpe 11 "computers count pairs in web pages, books, and much more" | GPT-NeoX (arXiv 2204.06745), 3.2 | "we train a new BPE tokenizer based on the Pile", and the Pile has web pages, books, code and more (same paper, section on data). For Qwen3 the text is not public, and the screen says so. Its vocabulary starts from cl100k_base ("select the vocabulary cl100k base as our starting point", arXiv 2309.16609, 2.2) |
| bpe 11 "frequent enough to be one token" | `tokens.json` strawberry.joins | er, err, erry, berry, ` straw` + `berry` are joins of the list, in this order. The last one is far down, so the pair was then the most frequent one left |
| care 0 "often set prices [...] in tokens" | OpenAI, developers.openai.com/api/docs/pricing | "Prices per 1M tokens." A person with a subscription pays by the month |
| care 0 "[...] and limits in tokens" | Anthropic, context windows | "up to 1M tokens, depending on the model" |
| care 1 "33", "376" | `tokens.json` languages | Article 1 of the Universal Declaration of Human Rights in both languages (UDHR in Unicode, github.com/eric-muller/udhr). 170 and 232 characters |
| care 2 "One likely reason" | `shan.json` | Two small vocabularies of ours that differ in one page: with 100 English pages the Shan article has 657 tokens, with one Shan page among them 162, and the English one 40 and 40 (ten texts: Shan 148 to 165, English the same in seven, and one token more in three). So the counted text is a cause in our test. The text of the real list is not known, so the film says "one likely reason", and "likely" stays on the screen. A second cause is certain: a Shan letter has three bytes (670 and 170 bytes, 3.9 of the 11.4 times) |
| care 2, human and ၵူၼ်း | `tokens.json` languages | ` human` is one token (3738). The Shan word (human, person: en.wiktionary.org) has eight in the article |
| care 3 "or counts letters" | Table of `data/count.json` of the old film | This model counted a letter right in 114 of 200 words as one token, and in 121 as letters. `spell.json`: "How many r are in strawberry?" gets "10" and "1" |
| care 3 "some languages [...] cost more" | `tokens.json` | 376 to 33 is 11.4 times for this article and this vocabulary |

## What I checked of the old film

- 72,600, 151,669, the joins, 33 and 376: the same in `tokens.py`.
- 81 and 198 of 200: from another form of the question, with eight spelled words before it. This film has a chat with one example, because a newcomer knows a chat: 73 and 200.
- Asked in plain words with no example, the model is right in 3 of 10 questions (`../tokenization/data/plain.json`), and often it only repeats the word. In the thinking mode, which is its default, it is right in 7 of 10.

## Limits

- One small model. Larger models spell better. The film says this, and I ran none.
- I chose the form of the question. In other forms the answer is right, or has other errors, or has no letters (tables A and B). In five of six questions without the example of the chat the letters win too, with lower numbers. In one ("How do you spell X?") they lose. The film names its form: thinking mode off, one example.
- With letters as tokens, spelling is near to copying. That is the point of the pair.
- Counting a letter: letters as tokens did not help this model in an earlier run (114 and 121 of 200). So the film says what the model gets, and not that the cut repairs counting.
- One run on the GPU of the laptop gave broken numbers (`!!!!`, token 0 again and again) while other work used it. It is thrown away. The program now stops on this, and the numbers of the film are from the CPU.
- The bare word `strawberry` with no space before it is three tokens (`str`, `aw`, `berry`). In the sentence and in the question it has a space, and it is one token.
- `neger`, a word of the old list of 200, is a slur in other languages. The next word of the list took its place.
- Other vocabularies differ. Shan has 537 tokens with cl100k_base and 292 with o200k_base. English has 33 with all three. The gap has become smaller.
- The film does not say that the model always fails: "strewnterry" is one answer in one form, and the recap says "a mistake".

## Tables of the checker, in short (`facts-review.md`)

The delta check (`facts-review.md`, Delta, table C): no question that asks for each letter gave strewnterry with the example, or the model is right with no example. So the film says "one example", shows the real chat, and does not say "we asked for each letter".

Table A. The same model, strawberry as one token, thinking off: greedy answer, and right answers in 40 samples.

| Question | Greedy | Right of 40 |
| --- | --- | --- |
| Spell this word: strawberry | strawberry | 0 (no letters) |
| How do you spell strawberry? | S-T-R-A-W-E-R-R-Y | 0 |
| Can you spell strawberry? | right | 24 |
| Spell out strawberry, letter by letter. | right | 17 |
| Please give me the letters of strawberry, one at a time. | right | 18 |
| What are the letters in strawberry, in order? | right | 24 |
| What are the letters in strawberry? | S, T, R, A, W, B, R, R, E, Y | 11 |
| Chat with one example (film) | S-T-R-E-W-N-T-E-R-R-Y | 0 of 100 |
| The same chat, thinking on (default) | | 15 of 16 |

Table B. 200 words, thinking off: right as one token, and right with spaces.

| Question | One token | Spaces |
| --- | --- | --- |
| Chat with one example (film); official template | 73; 77 | 200; 200 |
| Chat with two; with four examples | 77; 80 | 200; 200 |
| Write only the letters, with hyphens | 9 | 168 |
| Please give me the letters of X | 18 | 145 |
| What are the letters in X, in order? | 50 | 136 |
| Spell out X, letter by letter. | 38 | 88 |
| One line with the example inside | 29 | 88 |
| How do you spell X? | 60 | 14 |

With thinking on, the same chat: 120 of 200 words right as one token (one sample each).
