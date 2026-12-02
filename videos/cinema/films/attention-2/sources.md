# Sources

Script 11. Runs: 2026-11-30, on the processor of a laptop, float32, transformers 4.57.3, torch 2.9.1. Programs: `data/trunk.py`, `data/list.py`, `data/nouns.py`, `data/usual.py`, `data/things.py`, `data/lists.py`, `data/value.py`, `data/facts.py`, with `data/translator.py`. New since script 6: `value.py`. Each number of the film is in `data/facts.json`, and `facts.py` and `check.py` assert it. Web pages and papers: read on the same day, the words in quotation marks are from them. "Checker" means a run of the fact checker (`facts-review.md`, Deltas 1 to 7, and Pictures of 2026-12-01).

The translator is `Helsinki-NLP/opus-mt-tc-big-en-fr` (OPUS-MT, University of Helsinki, 2022, cc-by-4.0, revision 6e062862, 232,743,936 numbers). Its part that reads English has 6 layers of 16 heads, and each query, key and value has 64 numbers. The head of the film is layer 2, head 5, counted from 1.

**Setting.** "Greedy" takes the likeliest next token each time: all runs of the film. "Search" compares four continuations, which is the setting that comes with the model. All results that the voice says are the same with both.

## Each line of the script

| Line | Run or source | What it gives |
| --- | --- | --- |
| hook 0 | `facts.model` | An English to French model |
| hook 1 the three senses, hook 2 "a different word for each" | `facts.three sentences`, dictionaries | Nose of an elephant, stem of a tree, luggage space of a car (American English): trompe, tronc, coffre, in "An elephant / A tree / A car has a trunk." Both settings. French has more words (malle), the film says that each of the three senses has its own |
| hook 3 "Trunk takes information from elephant" | `facts.weight`, `facts.swap`, checker | In this head trunk takes 99.06 percent from elephant. The light is the value of this head (mix 3). It is not all information that goes from elephant to trunk |
| hook 4 "we cut one connection between them. This light does not reach trunk any more ... tree trunk" | `facts.cut.translation`, checker (Delta 5) | Layer 2, head 5, from trunk to elephant: "Un éléphant a un tronc.", both settings. There are 96 connections between the two words, and in other heads trunk still takes 50, 37, 37 and 36 percent from elephant. [Académie française](https://dictionnaire-academie.fr/article/A9T2465): tronc, "I. Partie de la tige principale d'un arbre". Also the torso (`under.md`) |
| hook 5 "called attention. ChatGPT uses attention, too" | Lesson, [GPT-4 Technical Report](https://arxiv.org/abs/2303.08774), [Vaswani 2017](https://arxiv.org/abs/1706.03762) | "Self-attention computes a dynamic, weighted mix of token representations". GPT-4 is "a Transformer-style model". The plan of the newest models is not public |
| same 0 "seven tokens: five words, the period, and an end mark" | `facts.tokens` | An, elephant, has, a, trunk, ., and `</s>`, which the translator adds |
| same 1 "a list of numbers", "the same list in each sentence" | `trunk.py` 1, checker | A fixed row of the embedding table: 1,024 numbers. The input of trunk is the same to the bit in the elephant, tree, car and camel sentence (same place). The digits of the picture are the row times 32 |
| same 2 | Logic of same 1, runs | One list, three words. "So our elephant has no trunk yet" names the picture: not decided yet. For the elephant it is what trunk takes. For tree and car the part that writes uses the other tokens, so there is no light in the picture |
| compare 1 "a question in numbers, not words", "a label in numbers" | Comparison, one time | The query and the key are lists of numbers and nobody can read them in words (`under.md`). Lesson: "each token emits a query asking what context it needs, a key advertising what it holds" |
| compare 2 "Both are lists; we show the two numbers that decide. The better they match, the higher the score" | Lesson, `trunk.py` part 2 | "Query (Q)", "Key (K)": learned linear maps of the list (here: of the list as it is in layer 2). 64 numbers each, turned and scaled so that 62 of the query are zero and two decide, no score changes (`under.md`) |
| compare 3 "gives an area. When both are large, the area is large: a match", compare 4 "Second times second is below zero: a small area, taken away. Together, the score is 8" | `facts.query`, `keys`, `products`, `score` | 1.3 x 6.6 + 1.9 x -0.3 = 8.58 - 0.57 = 8.01. Score of the model: 8.038. Width times height is an area, a fact of numbers that are not negative; -0.57 is drawn as an area of 1.9 x 0.3 that is taken away |
| compare 5 "also itself", "At the period, nearly all is taken away: a score of 0.1" | `facts.score`, `facts.keys` | The key of trunk gets 2.193. The period: 1.3 x 1.1 = 1.43, 1.9 x -0.7 = -1.33, together 0.1: 93 percent of the first area is taken away |
| compare 6 "Trunk has found elephant" | `facts.score` | A word for the best score |
| share 1 softmax, "Each lamp is one share", share 2 | Lesson, `facts.weight` | "Softmax turns each query row into non-negative weights that sum to 1". 99.06 |
| share 3 "makes the lead of elephant larger", attention weight | `facts.weight` | 8.0 against 2.5 becomes 99.06 against 0.37 percent |
| share 4 "how much trunk takes, not which word comes next" | Lesson | The attention weight multiplies the value. What the translator writes next has its own chances, made by the part that writes. 24.5 percent is for "une trompe.", not for one next word. The attention weight is 99.06 |
| mix 1 value, "what it hands over" | Lesson | "Content payload mixed into the receiver's representation" |
| mix 2 "99 percent of elephant's value" | `facts.weight` | 99.06 |
| mix 3 the light | Formula | The value times the attention weight goes to the token that looks |
| mix 4 "The first number of elephant's value is 2.43; trunk gets 2.41", picture "99 % of 2.43 = 2.41", "The other six add almost nothing" | `value.py`, `facts.first number of each value` | The first of the 64 numbers of each value, as they are in the model (not turned): -0.22, 2.43, 0.99, 0.71, -0.23, 0.75, 0.20. 0.9906 x 2.43 = 2.41 (2.411). The six others add +0.001. The place is arbitrary (index 0). It alone does not change the translation (checker, `under.md`) |
| mix 5 "The same with each number gives the mix, a list again" | Formula | 64 sums, one list of 64 numbers |
| mix 6 "added to trunk's list", "something of elephant in it", "The translator takes all seven lists through steps that we skip, then picks the French word" | Lesson, checker | "projects the concatenated head outputs and adds them back into the residual stream": one more learned step, and 15 other heads add, too. With the part that writes forbidden to look at elephant: "Un homme a une trompe.", and with the cut "Un homme a un tronc." Layer 1 has taken from elephant before, so "has" and not "now has". The part that writes looks at the seven lists of the part that reads, for each word of the French sentence |
| swap 1 "A camel has no such nose" | General knowledge | The sentence of the test is not true, and the film says so |
| swap 2 "Camel gets 97 percent. Its value is another list. The translator writes: tree trunk, its usual word in such sentences" | `facts.camel`, `value.py`, `facts.camel sentence`, `things.json` | 97.0. First number -0.69 (elephant 2.43). "Un chameau a un tronc.", both settings. Usual in such sentences: in the frame "A ... has a trunk.", 79 of 117 things (coffre 35, trompe 3), `under.md` |
| swap 3 to 6 | `facts.swap` | Two runs, one change in each: only the 64 numbers of the value in layer 2, head 5. Elephant sentence with the value of camel: weight 99.1, "Un éléphant a un tronc." Camel sentence with the value of elephant: weight 97.0, "Un chameau a une trompe." Both settings. Lesson: "Q and K choose where attention goes. ... V carries the content that gets mixed by those weights." |
| cut 0, cut 1 "Nothing comes through this connection. The other six share the one hundred percent. So the mix is another list" | `facts.cut`, `lists.json` | 11.3, 7.0, 7.8, 30.6, 3.8, 39.6 percent. The whole mix is another list (length 2.5 in place of 8.1). No single number is named: the checker showed that the first number alone does not make the tree |
| cut 2 "With this list ... its usual word again" (the one of swap 2) | `facts.cut.translation`, `things.json` | tronc, both settings. Also with the output of this head at zero |
| scale 0 "one head: numbers that make queries, keys, and values. Learned in training, the same for each sentence" | Lesson, model card | The numbers of the head are the learned maps for query, key and value (and for the mix). "Three learned linear transformations". Training data: "taken from OPUS" (pairs of translated sentences). The learned numbers are the same in all runs |
| scale 1, scale 2 | `facts.heads that read`, `facts.single cuts`, checker | 7 x 7 = 49 in each head, 6 x 16 = 96 heads in the part that reads, 4,704. One cut changes the translation, greedy and search. The theaters to the horizon (hook 5) have no number and no label: 126 x 128 as in Llama 3.1 405B |
| recap 2 "asks", "answers" | Comparison of compare 2 | Trunk takes from elephant (query, key, value). It is true for this sentence and shown by the cut |

## Out since script 6, and where it is now

Script 9: the second best score 2.5 is only on the screen. "The word it writes most often" is out, it was too wide.

The push (one measured direction, +1.12, 1.11, -0.02) is not in the film any more. `trunk.json` still has it. Llama's name and number, the numbers 0.14 and 99 to 97, and the next word are not in the voice. That nobody can read the query is in `under.md`.

## Limits

- The sentence was found among about 300 that I tried. The elephant is a case, the 30 new sentences are the test of it.
- One head of one small translator. No claim is made that this head "is for" elephants.
- The first number of the values is one of 64. The film does not say what it means.
- The translator is not very sure: 24.5 percent for "une trompe." against 9.0 percent for "un tronc.".
