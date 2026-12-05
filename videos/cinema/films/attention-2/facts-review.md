# Facts review: attention-2

This check is of `script.json` from 2026-11-30 11:09, `data/labels.py` and `storyboard.md` from 11:13. The main result is true and stronger than the sources say. I ran `trunk.py` and `list.py` again: all numbers are identical. Seven lines of the voice must change, and one picture must change.

## Lines that must change, worst first

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | same 2 | "So trunk must take information from other tokens. That is attention, in three steps: compare, share, mix." | "So the translator must use the other tokens, too. That is attention, in three steps: compare, share, mix." | FALSE for two of the three words. I cut the connection from trunk to car in all 96 heads of the part that reads: still `coffre`. I let no token but car itself take from car: still `coffre`. The tree is `tronc` with each cut, because `tronc` is also what the translator writes for "It has a trunk." The part that writes combines trunk and car itself. Only for the elephant must trunk take from the other token (all 96 heads cut: `tronc`). What follows from one number and three words is only that the translator uses the other tokens. |
| 2 | care 1, picture | "A hand of a patient holds a sheet of hospital paper." | A hand of a volunteer holds a test sheet. Second line of the sheet: `read back in English`. | FALSE as a picture. No patient got this text. Clinicians of Olive View-UCLA chose 20 instructions and translated them. Volunteers from the community, not patients and not health workers, told in English what the text said. |
| 3 | scale 2 | "Llama 3.1, an open model, has 16,128 heads." | "The largest Llama 3.1, an open model, has 16,128 heads." | FALSE for the name that is said. Table 3: 8B has 32 x 32 = 1,024 heads, 70B has 80 x 64 = 5,120, only 405B has 126 x 128 = 16,128. The label is right, the voice is not. |
| 4 | share 2 | "One point more makes a share 2.7 times as large." | "One point more than another token gives a share 2.7 times as large." | FALSE as it is heard, directly after 99 percent. One point more for elephant makes 99.06 percent 99.65, which is 1.006 times. For the end mark it is 2.70 times (0.37 to 1.00). The factor 2.718 is between the shares of two tokens. Label: `1 point ahead: 2.7 times the share`. The pegs are right. |
| 5 | cut 1 | "Their mix is about zero. So the translator writes the word for a tree trunk." | "Their mix is about zero. And with a mix of zero, the translator writes the word for a tree trunk." | The cause is missing. On this scale zero is neutral, so nothing follows from it. The rest of the model leans to the tree. I set the output of this head at trunk to zero, with no cut: `Un éléphant a un tronc.` with both settings, log odds -0.22 (film: +1.00, cut: -0.36). The -0.11 in the sources is only a linear remainder. |
| 6 | cut 0 | "Trunk cannot take from elephant, so the other six tokens share the 100 percent." | "Here, trunk cannot take from elephant, so the other six tokens share the 100 percent." | FALSE without "here". In other heads trunk still takes 50, 37, 37 and 36 percent from elephant. It is one head of 96. "The other six share the 100 percent" is TRUE by the rule (minus infinity, then softmax), 11.3 to 39.6 percent, sum 100.1 after rounding. |
| 7 | mix 1 | "We show one number for what a value adds: plus for the elephant's trunk, minus for the tree trunk." | "We show one measured number, a direction: plus pulls to the elephant's trunk, minus to the tree trunk." | TRUE BUT CAREFUL. It is 64 numbers times the gradient of the log odds in this one sentence, so it is exact only for small changes. For the cut it predicts -1.13, the real change is -1.36. For the swap it predicts -1.10, the real change is -1.12. "Adds" sounds like a property of the value. Label `one number for what it adds` to `one measured direction`. |
| 8 | compare 5 | "We turned them so that two decide; the scores stay the same." | "We turned and scaled them so that two decide; the scores stay the same." | TRUE BUT CAREFUL. The real lists give 64.3 for elephant. The model divides by 8 (the "scaled" of the lesson), and `trunk.py` puts this and the length of the query into the two numbers. I turned the lists again with another method: the score stays to 1e-13. One turn can even make one number decide. Label: `turned and scaled: 2 decide, same scores`. |

Optional, if there is time in the voice:

- **cut 2**: no change needed, and the label `in the part that reads` must stand here, too.
- **cut 3**: label at 3:47: `likeliest token each time. With search: 26 and 15`.
- **swap 2**: label `nouns tried: 46. Elephant to tree: 37. Noun to elephant: 12`.
- **compare 3**: label `8.58 - 0.57 = 8.01`, the score 8.0 is stamped from it.
- **scale 0**: picture `96 figures` (not "different").
- **mix 0**: "a list of numbers that tokens can take" (trunk also takes its own value).

## The points that were asked

**4,704.** Counted: the part that reads, 6 layers x 16 heads x 7 x 7 pairs (token that looks, token that is looked at). I ran all 4,704 cuts with the real generate, not only with the old translation as input: greedy changes 1, search with four continuations changes the same 1 (layer 2, head 5, trunk to elephant). The note "greedy only" in `sources.md` can go. I also cut each single connection of the part that writes (5,376 between the parts, 3,360 inside, greedy): 0 change. So "only this one" holds for 13,440 connections, and the voice says it for 4,704, which is right. "One connection inside, one of 4,704" is heard as all of the translator, and the label stays.

**The 30 sentences.** The order is proved by the log of the writer (2026-11-30 15:36:29 UTC). The list and the first run are in one command. Each of the 30 sentences is there for the first time, and none is in the 20 of the treatment or in the scratch programs. The result came at 15:38:41, `list.py` has not changed since, and my run gives a byte-identical `list.json`. The setting (greedy) stands in the treatment from 10:30, before the list. 28 and 23 are greedy, search gives 26 and 15. The label should say it.

**The camel.** In the program only the 64 value numbers differ. The value is also taken by the other six tokens, so I isolated it: elephant with the value of camel, only in what trunk takes, gives `tronc` (log odds -0.11). Only in what the six others take gives `trompe`. The camel with the value of elephant, only in what trunk takes, gives `trompe`. So trunk is the cause. The camel was chosen: of 83 nouns, 46 can be used, and 4 (camel, lion, ghost, angel) work in both directions and both settings. The other way alone: 37 (search 30) give the elephant a tree, 12 (search 10) give the noun an elephant's trunk. The film says only "the camel", and the label should say that the camel was found.

**Two numbers decide, same scores.** Yes. After the turn 62 numbers of the query are zero, the keys keep all 64, and the scores of the model are the same. The pair (1.3, 1.9) was chosen so that one decimal is enough. The voice says "two decide", which is honest.

**The one number.** A gradient direction, see line 7. Mix 1.11 and cut -0.02 are right: the six others give -0.0001 and -0.015. The picture may not show this number as a property of the value.

**ChatGPT.** "How a word takes information from other words, in AI models like ChatGPT" is TRUE: the [GPT-4 Technical Report](https://arxiv.org/abs/2303.08774) says "Transformer-style model [39] pre-trained to predict the next token", and "contains no further details about the architecture". ChatGPT is "fine-tuned from a model in the GPT-3.5 series" ([OpenAI](https://openai.com/index/chatgpt/)). GPT-1 is a "decoder-only transformer with masked self-attention heads". The [gpt-oss model card](https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf) says "build upon the GPT-2 and GPT-3 architectures". The plan of the newest ChatGPT models is not public, so "ChatGPT uses the same step" is TRUE BUT CAREFUL. New for scale 1: "The GPT models behind ChatGPT use the same step, again and again. But there, a token takes only from itself and from earlier tokens." Label: `GPT: only itself and earlier tokens`. Vaswani 3.2.3 ("prevent leftward information flow in the decoder") was read and is right.

**Llama.** Table 3 of [2407.21783](https://arxiv.org/abs/2407.21783) read: 405B, 126 layers, 128 attention heads, 8 key/value heads. "All the results presented in this paper are for the Llama 3.1 models". 500,500 pairs x 16,128 = 8,072,064,000, one pass. The film defines a head as "one set of queries, keys, and values". In this model 16 heads share one set of keys and values. The weights are still 128 for each layer, so the count is right. "Open" means open weights under the Llama license. Suggested label: `16 heads share keys and values`.

**Taira 2021.** Read in full (Europe PMC, PMC8606479). Table 3, "Selected Examples of Gross Errors in Translation": "You can take over the counter ibuprofen as needed for pain." Armenian: "You may take anti-tank missile as much as you need for pain." Google Translate, 20 statements, 20 volunteers, 5 March 2019 to 6 February 2020, "verbally explain to the research team member the meaning", so the English is what one volunteer said. "In a hospital study" is TRUE BUT CAREFUL (study by a hospital, no patients). "In a test by a hospital" is better. "We do not know why that model failed" is TRUE.

**The bark.** "The bark of the dog was loud." gives `écorce` with both settings, run again. It was found among about 30 bark sentences (`bark.py`, `tr4.py`). The case is true, and the film says it of one sentence. TRUE.

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| hook 0 "It writes the French word for an elephant's trunk" | TRUE | "Un éléphant a une trompe.", both settings. Dictionary read: "Trompe (de l'éléphant)". | Keep |
| hook 1 "We cut one connection inside, one of 4,704. Now it writes the word for a tree trunk" | TRUE BUT CAREFUL | See 4,704. `tronc` is also a torso: "Un éléphant a un tronc" is a correct French sentence about an elephant's body. The torso label is at 3:36 only, and it must stay. | Keep |
| hook 2 "Because of attention: how a word takes information from other words, in AI models like ChatGPT" | TRUE BUT CAREFUL | See ChatGPT | Keep |
| same 0 "The number is always 49,728" | TRUE BUT CAREFUL | In this translator, for trunk inside a sentence. Capital `Trunk` is `▁Tru` + `nk`. `trunks` is `▁trunk` + `s`. | "In this translator, the number is always 49,728." |
| same 1 "the number is the same. Yet ... three different French words" | TRUE | Run again. Three sentences, same ID. | Keep |
| same 2 "So trunk must take information from other tokens" | FALSE | Line 1 | Line 1 |
| compare 0 "seven tokens, with the period and an end mark" | TRUE | Token list | Keep |
| compare 1 "a query: a list of numbers that says what it looks for" | TRUE BUT CAREFUL | The lesson's reading. Nobody knows what this query says (writer's note). | Keep |
| compare 2 "Each token makes a key ..." | TRUE | Lesson, run | Keep |
| compare 3 "multiply ... and add. The score is 8" | TRUE | 8.58 - 0.57 = 8.01, the model's score is 8.038. The label `8.58 - 0.57 = 8.0` is wrong by 0.01. | Label `= 8.01` |
| compare 4 "The next best score is 2.5" | TRUE | 2.452 | Keep |
| compare 5 "We turned them so that two decide; the scores stay the same" | TRUE BUT CAREFUL | Line 8 | Line 8 |
| compare 6 "learned in training how to make queries and keys" | TRUE | Lesson, the maps are trained | Keep |
| share 0 "The scores become shares of 100 percent" | TRUE | Run | Keep |
| share 1 "99 percent" | TRUE | 99.06 | Keep |
| share 2 "softmax ... add up to 100 percent" | TRUE | Lesson, sum of the powers 3,125.6 | Keep |
| share 2 "One point more makes a share 2.7 times as large" | FALSE | Line 4 | Line 4 |
| share 3 "how much trunk takes from elephant. It is not the chance that elephant comes next" | TRUE | Lesson | Keep |
| share 4 "80 percent from tree, and 39 from car" | TRUE | 80.0, 38.9 (trunk takes 40.2 from itself). These two shares do not decide the French word. | Keep, see line 1 |
| mix 0 "Each token also makes a value: a list of numbers that other tokens can take" | TRUE BUT CAREFUL | After the cut trunk takes 30.6 percent from its own value. | "a list of numbers that tokens can take" |
| mix 1 "one number for what a value adds" | TRUE BUT CAREFUL | Line 7 | Line 7 |
| mix 2 "99 percent of 1.12. The others: almost nothing. The mix: 1.11" | TRUE | 0.9906 x 1.122, six others -0.0001 | Keep |
| mix 3 "added to the numbers of trunk. Now trunk carries information from elephant" | TRUE BUT CAREFUL | The mix goes through one more learned step. Two heads of layer 1 took from elephant before (50 and 20 percent), so "now" is not the first time. Strong evidence that trunk carries it: with the part that writes forbidden to look at elephant, it writes "Un homme a une trompe." | "So trunk carries information from elephant." |
| swap 0 "Camel gets 97 percent, and yet ... tree trunk" | TRUE | 97.0, both settings | Keep |
| swap 1 "we swapped the two values, and nothing else" | TRUE | Program, isolated run above | Keep, with the label on the choice |
| swap 2 "Elephant keeps 99 percent ... the camel gets an elephant's trunk" | TRUE BUT CAREFUL | Both settings. Chosen, see the camel. The elephant side is a weak decision (log odds -0.12). | Label on the choice |
| swap 3 "Query and key decide how much is taken. The value decides what is taken" | TRUE | By the formula, lesson | Keep |
| cut 0 | FALSE (trunk cannot take) | Line 6 | Line 6 |
| cut 1 "about zero. So ..." | UNSUPPORTED as a cause | Line 5 | Line 5 |
| cut 2 "We cut all 4,704 connections ... Only this one changed the translation" | TRUE | See 4,704 | Keep, label |
| cut 3 "30 new sentences ... 28 ... 23" | TRUE BUT CAREFUL | See the 30 sentences | Label on the setting |
| scale 0 "one attention head ... The part that reads has 96 heads" | TRUE | 6 x 16 | Keep |
| scale 1 "ChatGPT uses the same step ... only from itself and from earlier tokens" | TRUE BUT CAREFUL | See ChatGPT | See ChatGPT |
| scale 2 "Llama 3.1, an open model, has 16,128 heads. For one thousand tokens ... 8 billion" | FALSE (which Llama) | Line 3 | Line 3 |
| care 0 "the same translator gave a dog the bark of a tree" | TRUE | See the bark | Keep |
| care 1 "In a hospital study, Google Translate turned ibuprofen into an anti-tank missile. We do not know why" | TRUE BUT CAREFUL | See Taira | "In a test by a hospital, ..." |
| recap 0 | TRUE | As above | Keep |
| recap 1 "Cut one connection, and the elephant gets a tree" | TRUE BUT CAREFUL | In this sentence. The torso label covers the word. | Keep |

## Pictures

1. `share 4`: `An` must become `A` in both swapped sentences.
2. `same 1`: the same block before each part says that the word alone decides. Show the three sentences, as line 1 says that the other tokens decide.
3. `scale 0`: "96 different figures" is FALSE. Heads 7 and 12 of layer 1 are identical (each token looks only at itself, 100 percent). 95 figures differ. "each does something else" in the last column must go.
4. `scale 1`: the lines are of the translator with the sentence `An ... end`. The label says ChatGPT. Use equal thin lines without weights, so that nobody reads them as ChatGPT's. An end mark is not a token of a text that goes on.
5. `compare 5`: "62 go to exactly zero" is of the query only. The keys keep 64 numbers. The storyboard says so, the drawing must, too.
6. `hook 0`: the tree shadow before the sentence is supported (`tronc` for "It has a trunk.").
7. The name of the translator is never on the screen. Add `OPUS-MT, Helsinki` once, small.

## What I ran

Programs and outputs: `scratch/attention-2-facts/` (`rerun1/`: the writer's programs, again, identical. `x1/e1.py`: turn, softmax +1, cuts of all heads for car and tree. `x1/e2.py`: swap for trunk only, zero output, 4,704 real translations with greedy and search. `x1/e3.py`: all single cuts of the part that writes. `x1/e4.py`: blocked cross-attention, bark). All on the CPU. I read `taira.xml`, GPT-1, gpt-oss and the Llama table. I could not read the Larousse page (404). Not run: the 83 nouns again.

# Delta 1

This check is of script 2 (`script.json` 12:10, `labels.py` 12:10, `storyboard.md` and `sources.md` 12:15). I read all lines again. The eight changes are in. `usual.py` and `trunk.py` give byte-identical files. Two lines of the voice and two pictures must change.

## Must change, worst first

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | scale 1 | "The largest Llama 3.1 has 16,128 heads: for one thousand tokens, 8 billion weights." | "The largest Llama 3.1 has 16,128 heads: for one thousand tokens, 8 billion attention weights." | FALSE as it is heard. The weights of a model are its learned numbers, and "Llama 3.1, 8 billion" is the name of the small model. The largest one has 405 billion. The label is right. |
| 2 | cut 1, voice and picture | "Their mix is about zero. With nothing added, this translator writes its usual word: tree trunk." Picture: "Nothing goes into the list of trunk." | "Their mix is about zero. With no push, this translator writes its usual word: tree trunk." Picture: "No push goes into the list of trunk." | FALSE for the cut. Only the one measured number is about zero (-0.02). The mix of the six has 64 numbers with a length of 2.5 (8.1 before the cut), and they are added. The run with nothing added (output of the head at zero) also gives `tronc`, with both settings. |
| 3 | compare 1 and mix 3, picture | "with its row of cells", "its list, from 0:35" | Change the cells of the row before compare 1. Label at the plate: `layer 2: its list after layer 1` | FALSE as a picture. The list that goes into layer 2 is not the list of 0:35 (cosine 0.77), and it is not the same in each sentence (0.986 to 0.992, query 0.97 to 0.99). Layer 1 has already used attention on it. The voice "From its list" is TRUE with this label. Without it, a listener concludes: same list, so the same query each time. |

## Changed lines

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| same 0 "In this translator, always 49,728" | TRUE | Run | Keep |
| same 1 "this number is looked up, and trunk becomes a list of numbers: the same list each time" | TRUE | Row 49,728, 1,024 numbers. The input of trunk is bit-identical in the elephant, tree, car and camel sentence (same place, 5). The numbers on the screen are the row times 32 (the raw row starts -0.003, 0.025). Correct `sources.md`. | Keep |
| same 2, same 3 "So the translator must use the other tokens, too" | TRUE | Delta line 1 of script 1 | Keep, no beam |
| compare 0 "five words, the period, and a mark for the end" | TRUE | Token list | Keep |
| compare 1 "From its list, trunk makes a query" | TRUE BUT CAREFUL | Line 3 | Label |
| compare 2 "Each token, trunk too, makes a key" | TRUE | Run | Keep |
| compare 4 "A higher score is a better match. The next best is 2.5" | TRUE | 2.452 | Keep |
| share 3 "One point ahead of another token is 2.7 times its share" | TRUE | Ratio of two shares, 2.718 | Keep |
| share 3 "Elephant is 5.5 points ahead of the next: more than 200 times" | TRUE BUT CAREFUL | On paper 8.01 - 2.49 = 5.52. In the model 8.038 - 2.452 = 5.586, which is 5.6. The ratio is 267 (model), 258 (pegs), 250 (paper), 245 (from 5.5). "More than 200" is safe. | "about 5.5 points ahead", or keep |
| share 4 "It does not say which word comes next. It says how much to take" | TRUE | Lesson | Keep |
| mix 1 "one measured number: plus pushes toward ..., minus toward ..." | TRUE | With the label `one measured direction of 64 numbers` | Keep |
| mix 3 "added to trunk's list. So trunk carries information from elephant" | TRUE | Blocked cross-attention: "Un homme a une trompe." | Keep |
| mix 4 "The rules ... were learned in training, and stay the same. The weights are new for each sentence" | TRUE BUT CAREFUL | The learned numbers of a model are also called weights, so "the weights are new" is heard against "learned". | "The attention weights are new for each sentence." Label `attention weights: new for each sentence` |
| swap 0, 1, 2 | TRUE | Run. Both settings, isolated on trunk. `found among 83 nouns` is right. Of 46 usable nouns 4 work both ways and in both settings. | Keep. Better label: `camel: 1 of 4 that work, of 46 nouns` |
| cut 0 "Here, trunk cannot take from elephant" | TRUE | One head | Keep |
| cut 1 "its usual word: tree trunk", label 85 of 100 | TRUE BUT CAREFUL | `usual.py` was run once, and the list was not trimmed. It counts one frame. My own 89 nouns in the same frame: `tronc` 60 (search 58), `coffre` 27, so it is the usual word and the share depends on the nouns. Without a noun it is `tronc` in 7 of 10 (3 times `coffre`). In the 30 sentences, nothing added gives `tronc` in 20 of 28 (search 13 of 26), so "usual" does not explain all 23. The label that names the frame must stay. | Line 2 |
| cut 2 "one attention head" | TRUE | | Keep |
| cut 3 "In each, seven tokens can take from seven: 4,704 connections ... only this one changed the translation" | TRUE | 7 x 7 x 96, both settings. Heard alone, "4,704" could be in each head. | "in all, 4,704 connections", or keep with the label |
| cut 4 "Of 30 ... 28 came out right. The same cut turned 23 of those 28" | TRUE BUT CAREFUL | Counted is only the word `trompe`, not the whole translation. Some others are odd ("recroquevillait"). | "28 got the right word" |
| scale 0 "The GPT models behind ChatGPT use the same step" | TRUE BUT CAREFUL | As before. The plan of the newest models is not public. | Keep |
| scale 2 "this one gave a dog the bark of a tree" | TRUE BUT CAREFUL | After Llama, "this one" is heard as Llama. | "ours gave a dog the bark of a tree" |
| recap 1 | TRUE | With `(also: torso)` at cut 1 | Keep |

## Labels and pictures

`OPUS-MT, Helsinki`, `1 point ahead: 2.7 times the share`, `8.0 - 2.5 = 5.5 points ahead`, `64 numbers, turned and scaled`, `8.58 - 0.57 = 8.01`, `1 changed the translation`, `search: 26, 15`, `an open model` and the picture of 96 figures are right. Cut 1: `in 85 of 100 sentences: A ... has a trunk.` is right for that list.

What I ran: `attention-2-facts/x2/d1.py` (lists, queries, norm of the mix, my nouns), `attention-2-facts/rerun2/` (`usual.py`, `trunk.py`).

# Delta 2

This check is of script 3 on disk (`script.json` 12:25:15, `labels.py` 12:26:34, `sources.md` and `storyboard.md` 12:28:27). Programs and run files are unchanged, except for pages. One line of the voice should change. There is no false line.

Two phrases of the request are not in these files. No voice line has "about half": only the storyboard says it, at scale 0 (28 of 49 lines, 57 percent, and 500,500 of 1,000,000 pairs), which is right. Mix 3 says "The real mix is a list, added to trunk's list, number by number", without "too". If another script exists, I have not checked it. The last line is the one of Delta 1.

## Should change

| Where | Old | New | Why |
| --- | --- | --- | --- |
| share 3 | "Each point ahead multiplies the share by 2.7." | "Each point ahead of a token is 2.7 times its share." | TRUE BUT CAREFUL. "The share" has no owner. After 99 percent a listener hears that the share of elephant is multiplied. For elephant one point more gives 99.06 to 99.65. Delta 1 had the other token in the sentence. The label `1 point ahead: 2.7 times the share` has the same gap. |

## Changed lines

| Sentence | Verdict | Evidence |
| --- | --- | --- |
| same 0, same 1 "looks this token up, and trunk becomes a list of numbers: the same list each time" | TRUE | Row of the table, input bit-identical in four sentences. The numbers are the row times 32. |
| compare 1 label `layer 2: its list after layer 1`, cells change first | TRUE | Delta 1, line 3 |
| compare 3 "first number times first number, second times second, and add. The score is 8" | TRUE | 8.58 - 0.57 = 8.01 |
| compare 4 "Next comes the end mark: 2.5" | TRUE | 2.452 |
| share 3 "Two points: about 7 times" | TRUE | 2.718 squared is 7.39, 2.7 squared is 7.29 |
| share 3 "Five and a half points, as here: more than 200 times" | TRUE | 5.52 on paper, 5.59 in the model. 245 from 5.5, 258 from the pegs, 267 in the model. |
| mix 1 "Of each list, we measured one thing: how much it pushes, plus toward ..., minus toward ..." | TRUE | With `one measured direction of 64 numbers`. The ring of 64 real cells is right. |
| mix 2 "The other six share one percent: almost nothing" | TRUE | 0.94 percent, push -0.0001 |
| mix 3 "The real mix is a list, added to trunk's list, number by number" | TRUE BUT CAREFUL | The mix has 64 numbers, trunk's list has 1,024. One more learned step, with the other 15 heads, makes 1,024 numbers of it, and these are added. The groove in the picture must widen the row before "cell under cell". |
| mix 4 "How to make queries, keys, and values was learned in training, and stays. The attention weights are new for each sentence" | TRUE | Lesson, run |
| swap 0 "But its value does not push toward the elephant's trunk: the translator writes tree trunk" | TRUE | I measured it on camel's own sentence, too: +0.09 (the +0.01 is on the elephant scale). Mix +0.08 against log odds -0.92. With the connection of camel cut: `tronc` as well. The cause is shown by the swap. |
| swap 1 "So we gave elephant the value of camel, and camel the value of elephant. Nothing else" | TRUE | Program, both settings, isolated on trunk |
| swap 2, label `camel: 1 of 4 that work, of 46 nouns` | TRUE | `nouns.json`, both ways, both settings |
| `+1.12` and `+0.01` in swap 1 | TRUE BUT CAREFUL | Both on the scale of the elephant sentence. On camel's scale the value of elephant is +0.37, and the swap still flips the word. Do not let a number predict the camel result. |
| cut 1 "With no push", cell picture | TRUE | Delta 1, line 2 |
| cut 3 "in all, 4,704 ... Only this one" | TRUE | Both settings |
| cut 4 "28 had the right word. With the same cut, 23 of those 28 were tree trunks" | TRUE | With the label on the search |
| scale 0, scale 1 "For one thousand tokens, the largest Llama 3.1 makes 8 billion attention weights" | TRUE | 500,500 x 16,128 = 8,072,064,000, one pass |
| scale 2 "our translator" | TRUE | |

Picture: at share 3 one peg at the foot of the ladder is the share of `end`, and `end` has 12 pegs in the columns. Use one scale, or say `end = 1`.

What I ran: `attention-2-facts/x2/d2.py` (push of camel and elephant on both scales, camel cut).

# Delta 3

This check is of script 4 on disk (`script.json` 13:24:11, `labels.py` and `sources.md` 13:20:28, `storyboard.md` 13:25:12). The programs `translator`, `trunk`, `list`, `nouns`, `usual` and their run files are unchanged. `lists.py` was run again and gives a byte-identical `lists.json`. One line of the voice must change. One label must come back.

## Must change, worst first

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | scale 1, voice | "The largest Llama 3.1, an open AI model, makes 8 billion attention weights ..." | "The largest Llama 3.1, an open-weight model, makes 8 billion attention weights ..." | FALSE as it is heard. "An open AI model" is heard as "an OpenAI model", and Llama is from Meta. The Llama 3.1 Community License (read) gives the weights with conditions, so "open-weight" is the correct word. The words "a large open model" are not in `script.json`. |
| 2 | cut 1, label that left | no torso label | Bring `(tronc: also torso)` back at 3:38, with `in 85 of 100 sentences` | The claim is too strong without it. *Tronc* is the torso, too. Of the 85 nouns 25 are people (teacher, nurse, boy, king, baby ...) and many are animals, where "un tronc" reads as a torso. So "its usual word: tree trunk" is a gloss of the word and not a fact about the trees. The cut and the elephant sentence have the same gap. |

## Should change

| Where | Old | New | Why |
| --- | --- | --- | --- |
| cut 4, label that left | no search label | Keep `likeliest token each time (search: 26, 15)` at cut 4, or publish the text under the film with it | TRUE BUT CAREFUL. 28 and 23 are greedy, and the greedy setting was fixed before the list. The setting of the model as it comes (search) gives 26 and 15, a weaker result. Without the label the viewer gets only the stronger one. |
| swap 2, label | `we chose camel: it works both ways` | `we chose camel: 4 of 46 nouns work both ways` | TRUE BUT CAREFUL. True of camel with both settings. Without the number a viewer thinks that camel stands for the rest. |
| text under the film, line "Two small words" | "has" and "a" have a plus, too, "With 0.1 percent each, they do not count here." | Add: "After the cut they have 7 and 8 percent, and they pull against trunk." | FALSE for the cut: they add +0.04 and +0.05, and end adds +0.04. Together they cancel the -0.18 of trunk. "Nobody can say why" must be "we do not know why". |
| mix 4, picture | `trompe \| tronc` over the two sentences | Keep only the percents | The tree is *tronc* in each cut (also when trunk takes nothing), so its 80 percent does not decide the word. The shadows suggest that it does. |
| scale 1, storyboard | "a wave for 1,000 tokens" | keep | 8,072,064,000 is one pass. |
| the text under the film | in `sources.md` only | `meta.json` or the published description | None of the labels that left is said anywhere the viewer can read. |

## Changed lines

| Sentence | Verdict | Evidence |
| --- | --- | --- |
| hook 1 "cut one connection between two words, one of 4,704" | TRUE BUT CAREFUL | The two words are trunk and elephant, and 96 connections are between these two words, one in each head (this one is the head of the film). 4,704 is the part that reads only, and the label for that left the hook. It is safe, because none of the other 8,736 changes it. The label at cut 3 stays. |
| same 1 "trunk starts as a list of numbers: the same list each time" | TRUE | Bit-identical in four sentences. "Starts" covers layer 1. |
| compare 1 "From its list, trunk makes a query" | TRUE BUT CAREFUL | The label of layer 2 left. The word "starts" and the missing digits carry it. |
| board `tronc = tree trunk` from compare 0 | TRUE BUT CAREFUL | True for the head at zero, with both settings. The storyboard says "trunk has taken nothing yet", which is false: in layer 1 two heads take 50 and 20 percent from elephant. |
| compare 4 "Second best: the end mark, 2.5" | TRUE | 2.452, third is trunk with 2.193 |
| share 3 "One point ahead: 2.7 times as much. Each further point: 2.7 times again. Elephant is 5.5 points ahead: more than 200 times" | TRUE | 2.7, 7.4, 20.1, 54.6, 148.4, 245 at 5.5, 250 from 8.01 and 2.49, 267 in the model. The ladder has one scale now, its foot is the share of `end`. The comparison is with the end mark, which beat 4 names. |
| mix 1 "plus pushes the translation toward ..., minus toward ..." | TRUE BUT CAREFUL | The label of the direction left, "we measured one thing" carries it, and the text under the film has the rest. Values of the five others are hidden. They do count in the cut. |
| mix 2 | TRUE | 0.94 percent, -0.0001 |
| mix 3 "The whole mix is a list, added to trunk's list, number by number" | TRUE BUT CAREFUL | `lists.json` gives trunk's list into layer 2, the part of this head (64 to 1,024), and the sum of the two. The sum is not the next list of trunk: 15 other heads add (this head's part has length 8.75, all of them 21.3), then the layer normalizes. The sum matches the true one only at cosine 0.91. Do not call the third row trunk's new list. The first row is not the list of 0:30. |
| mix 4 "learned from translated texts" | TRUE | Model card: "Training data is taken from OPUS", data `opusTCv20210807+bt` ("bt": back-translated by a machine) |
| swap 0 "its value does not push" | TRUE | +0.01 on the elephant scale, +0.09 on camel's own |
| swap 1, 2 | TRUE | Run |
| cut 0, cut 2, cut 3, cut 4 voice | TRUE | Run. Cut 4: see the search label |
| scale 0 | TRUE BUT CAREFUL | As Delta 2 |
| scale 2 | TRUE | The bark, both settings. "We do not know why" is right. |
| hook, recap, other labels | TRUE | `AI translator: OPUS-MT` is right. |

Notes: the labels `layer 2, head 5` and `one measured direction` can stay out. The old `lib/` files still hold the old labels (`row.powers`, the car at mix 4, digits of the list at compare 1), and the director must update them before the film is rendered.

What I ran: `attention-2-facts/rerun3/lists.py`, `attention-2-facts/x2/d3.py` (norm of the head's part, layer norm, ladder, nouns). Not read: the OPUS data itself.

# Delta 4

This check is of script 5 (14:21:18), `labels.py` 14:19:36, `storyboard.md` 14:22:10, `under.md` 14:21:18. `things.py` was run again and gives a byte-identical `things.json`. The log of the writer shows that the list and its first run are in one command (18:29:58 UTC), and it was run once. One wording must change. No line is false.

| Where | Verdict | Evidence, new |
| --- | --- | --- |
| compare 1 "We cannot read what these numbers mean. They work by matching." | TRUE BUT CAREFUL | "We" are the makers of the film: no words were found for this query. It does not say that nobody can. Keep. |
| mix 1 "Of the whole list, we show one thing we measured" | TRUE BUT CAREFUL | A direction, exact for small changes. `under.md` says so. Keep. |
| mix 3 "The whole list is mixed like this, and added to trunk's list, number by number" | TRUE BUT CAREFUL | One more learned step makes 1,024 numbers of the 64. The picture has no third row and shows 15 other heads, which is right. Keep. |
| scale 0 GPT, scale 1 "The AI model Llama 3.1, in its largest size" | TRUE BUT CAREFUL, TRUE | GPT: as before. Llama: no OpenAI in the sound any more, 8,072,064,000 in one pass. Keep. |
| swap 2 "We chose camel: most nouns do not work both ways" | TRUE | Of 46 nouns 9 work both ways (greedy), 5 (search), 4 with both. Picture: dog, cow, rabbit get no elephant's trunk in the runs, right. |
| cut 1 "its usual word: tree trunk" | TRUE BUT CAREFUL | 79 of 117 things (search 81), 79 of 105 without vehicles, 67 of 93 without vehicles and plants. Vehicles 0 of 12, buildings 5 of 12, home 5 of 12. So "usual" holds for this frame and these nouns. With no person, animal or body, the torso is out. `tronc` has other senses too (a church has a "tronc", a collection box), so "tree trunk" stays a gloss. The picture of no count and no torso label is fine, if `under.md` is published. |
| `under.md`, line 3 | UNSUPPORTED | "Queries, keys and values have 64 numbers. We turned and scaled them so that two decide": only queries and keys were turned. Values are 64 numbers with one direction. New: "Queries and keys have 64 numbers. We turned and scaled them so that two decide, with the same scores. A value has 64 numbers, too, and we show one measured direction." |
| `under.md`, the rest | TRUE | "has" and "a" 7 and 8 percent after the cut, 4,704, 28/23, 26/15, 4 of 46, 79 of 117, about 300 tries, torso. The bark is gone from the script and from the labels, which is fine. |

`under.md` is not in `meta.json`. It must reach the viewer (description or page), because cut 4, the torso, the turned lists and the direction are only there.

What I ran: `attention-2-facts/rerun4/things.py`.

# Delta 5

This check is of script 6 (17:58:01), `labels.py` 17:58:01, `storyboard.md` 17:58:13, `sources.md` and `under.md` 17:56:04. No run file has changed since Delta 4. I read all lines as a listener. Two lines must change, and two should.

## Must change

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | hook 4 | "Now we cut the connection between them. The light does not reach trunk any more." | "Now we cut one connection between them. This light does not reach trunk any more." | FALSE. There are 96 connections from trunk to elephant, one in each head, and the film says 4,704 later. In the other heads trunk still takes 50, 37, 37 and 36 percent from elephant. Hook 3 says that the light is "this information", so a listener believes that no information from elephant reaches trunk any more. In the run it still does: the one cut changes trunk's final list by 1.76, all 96 cuts by 3.47. After the one cut the list is still 2.51 away from the list after all 96 cuts, so the other connections from elephant still change trunk's list. Only the light of this head stops. |
| 2 | same 0 | "The sentence is cut into seven pieces, called tokens." | "The sentence is cut into six pieces, called tokens. A mark for the end is the seventh." | FALSE. Six tokens come from the text, and the seventh is the end mark that the translator adds. Label `7 tokens` stays. |

## Should change

| Where | Old | New | Why |
| --- | --- | --- | --- |
| recap 2 | "So the word elephant tells the word trunk: you are my nose." | "So the word trunk asks, and the word elephant answers: you are my nose." | TRUE BUT CAREFUL. "Tells" turns the direction around: the film says that trunk takes, by its query. With "asks, answers" the picture says what the steps say. Nobody in the model speaks, and it is fine as a last picture. |
| swap | no word on the choice of camel | Keep `under.md`: "Of 46 nouns, 4 work both ways with both settings (9 with the likeliest token)." | TRUE BUT CAREFUL. "We chose camel: most nouns do not work both ways" is out of the voice, so only `under.md` says that camel is an exception. Add the words. |
| mix 5 | "This is the mix: a push of 1.11." | "This is the mix. Its push is 1.11." | TRUE BUT CAREFUL. The mix is a list of 64 numbers, 1.11 is one measured thing of it. |
| scale 0 | "The translator reads with 96 heads: 4,704 connections." | "With seven tokens, the translator reads with 96 heads: 4,704 connections." | TRUE BUT CAREFUL. 4,704 is for this sentence, in the part that reads. `under.md` has it. |

## All lines

| Sentence | Verdict | Note |
| --- | --- | --- |
| hook 0 to 2, "part of a tree, or of a car", "French has three different words" | TRUE | trompe, tronc, coffre. American English for the car. Other French words (malle) are not claimed. |
| hook 3 "Trunk takes information from elephant. You see this information as light" | TRUE BUT CAREFUL | The light is the value of this head (mix 4). It is not all information that goes from elephant to trunk. |
| hook 5 "Taking information from other words is called attention. ChatGPT uses attention, too" | TRUE BUT CAREFUL | Lesson, GPT-4 report. Attention can take from the token itself, too. |
| same 1 "With a tree, a car, or an elephant, trunk starts with the same list" | TRUE | Bit-identical at the same place |
| same 2 "This list alone cannot say which trunk. ... All seven lists go into step one" | TRUE BUT CAREFUL | Layer 1 changes the lists before the film's head uses them (`under.md`). |
| compare 1 "The query says what trunk looks for" with compare 2 "We cannot read them. They work by matching" | TRUE BUT CAREFUL | Both stand together. "Learned in training" is right. |
| compare 3 to 5 | TRUE | 8.01, second 2.452 (the end mark). "Trunk has found elephant" is a word for the best score. |
| share 1 to 6 | TRUE | 99.06. "Softmax makes the lead of elephant much larger": 8.0 to 2.5 becomes 99.06 to 0.37, true for this sentence. "Takes almost only from elephant" holds in this head. |
| mix 1 to 4 | TRUE | 1.12 is a direction of 64 numbers. The other six add -0.0001. |
| mix 6 "trunk's list has something of elephant in it. This list goes on, up to the French word" | TRUE BUT CAREFUL | One more learned step, 15 other heads, then four layers more. Proof: the part that writes forbidden to look at elephant gives "Un homme a une trompe.", and with the cut "Un homme a un tronc." |
| swap 1 to 4 | TRUE | Run, isolated on trunk |
| cut 0, cut 1 "Their pushes cancel: the mix has almost no push" | TRUE | +0.04, +0.05, +0.04, +0.01, +0.01, -0.18 in this direction, sum -0.02 |
| cut 2 "With no push, this translator writes its usual word" | TRUE BUT CAREFUL | 79 of 117 things (frame only), `under.md` |
| scale 1 "Only this one changed the translation" | TRUE | 4,704 real translations, both settings |
| scale 2 "16,128 heads" | TRUE | Table 3, 126 x 128. "Huge": 405B. |

Storyboard: the light has the meaning "information that goes from a token to `trunk`" (hook) and "the value of elephant on its way" (mix 4). It is one head only, so the channel in the hook must not say "all". The sparks 990, 1, 1, 1, 3, 0, 4 match the weights (sum 1,000). The digits of the list at `trunk` (-0.09, 0.80, 0.21, -0.37) are the row times 32. `data/story_times.py` is empty (0 bytes).

What I ran (through `one.py`): `attention-2-facts/x2/d4.py` (trunk's final list with one cut and all 96 cuts, the part that writes blocked from elephant).

# Delta 6

This check is of script 7 (18:10:09), `labels.py` 18:10:19, `storyboard.md` 18:12:18, `sources.md` 18:12:18, `under.md` 18:12:32. `value.py` was run again and gives a byte-identical `value.json`. `under.md` is the same as in `meta.json`. Three places must change.

## Must change

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | cut 1 and cut 2 | "The mix comes only from the other six. Its first number falls from 2.41 to 0.14. With this mix, the translator writes ..." | "The mix comes only from the other six. It is another list: its first number, for example, falls from 2.41 to 0.14. With this list, the translator writes its usual word for trunk: tree trunk." | Each sentence is true, and the cause that a listener draws is FALSE. I ran it: with no cut, the first number alone set to 0.14 gives `trompe` (both settings). With the cut, the first number kept at 2.41 gives `tronc` (both settings). In the gradient the first number is -0.003 of 1.123, place 50 of 64 by effect. The mix as a whole makes the tree. Storyboard, "the first number is nearly gone" and "loses its color": keep the cell, but light the whole ribbon as another list. |
| 2 | hook 2 | "French has three words for trunk." | "French has a different word for each." | FALSE. French has more words (malle, for example). Each of the three senses has its own word. |
| 3 | cut 0 | "Back to the cut. Nothing comes through from elephant." | "Back to the cut. Nothing comes through this connection." | FALSE as it is heard. In other heads trunk takes up to 50 percent from elephant. Delta 5 set "one connection" and "this light". |

## Should change

| Where | Old | New | Why |
| --- | --- | --- | --- |
| compare 2 | "The best match wins." | "A better match gets more." | TRUE BUT CAREFUL. Softmax shares. Nothing wins alone: in the car sentence trunk gets 40 percent and car 39. |
| `under.md` | "A value has 64 numbers. We chose the first one to follow." | Add: "It alone does not change the translation." | Run, see line 1. |

## Checked lines

| Line | Verdict | Evidence |
| --- | --- | --- |
| mix 4, 5 "the first number of each value ... 2.43 ... 2.41 ... the sum is 2.41" | TRUE | Index 0 of the 64 numbers of the value, as they are in the model, not turned. It is the third largest by size, and the place is arbitrary. 0.9906 x 2.43 = 2.41, the six others +0.001. |
| mix 6 "The same is done with each number. The result is the mix, a list again" | TRUE | 64 sums |
| cut 1 "The mix comes only from the other six", "falls from 2.41 to 0.14" | TRUE | Weights 11.3 to 39.6, sum of the first numbers 0.137 |
| swap 1 "now 97 percent, before 99", swap 2 "its usual word: tree trunk" | TRUE BUT CAREFUL | 97.0, 99.1. The query of trunk is nearly the same (cosine 0.987). "Usual" is for the frame: 79 of 117 things, in `under.md`. |
| swap 3 to 5 | TRUE | As Delta 5. Values 2.43 and -0.69 are the first numbers. |
| compare 2 "the query as a question, each key as a label" | TRUE BUT CAREFUL | A comparison, told one time, as FORMAT.md asks. Lesson: "a query asking", "a key advertising". |
| recap 2 | TRUE | The picture says what the steps say. |
| scale 0 "Large AI models have thousands" | TRUE BUT CAREFUL | Llama 3.1 405B: 16,128, 70B: 5,120. Not GPT-2 small (144). |
| `under.md`, 4,704, camel, 28/23, 26/15 | TRUE | Read. |

What I ran (`one.py`): `attention-2-facts/rerun5/value.py`, `attention-2-facts/x2/d5.py` (first number alone, with and without the cut).

# Pictures, draft of 2026-12-01

This check is of `dist/attention-2-draft.mp4` (350.5 s, 768 x 432, file of 02:44), with a frame each 3 seconds (117 frames) and closer frames at the places of doubt. I compared them with `lib/`, `data/`, and the runs. `ribbons.py` was run again and gives a byte-identical file. All digits that can be read are right.

Script 8 (18:21) is newer than Delta 6 (script 7, 18:10), so its words were new to me. I read them: all are TRUE or were fixed in Delta 6. One is TRUE BUT CAREFUL: swap 2, "tree trunk, the word it writes most often". It holds for "A ... has a trunk." only (79 of 117 things, 0 of 12 vehicles). The label `the word it writes most often` needs "in this kind of sentence", or `under.md` must stay.

## Must change

| # | Where | What the picture says | Why, and the change |
| --- | --- | --- | --- |
| 1 | scale 2 (5:20 to 5:26), the wave | Several connections, and later whole houses, go dark at one time. | FALSE against "We cut them one at a time". In the code the wave covers 4 connections in the first house and up to 340 after that (about 7 houses of 49). Each run cut one. Let one pane go dark at a time in the first house (`cuts.y` = 1). After that let one house at a time, at most, go dark (49). A fast count is fine. |
| 2 | mix 6 (3:42 to 3:46), the frames | Eight of the 24 cells get a yellow frame (cells 3, 5, 7, 9, 12, 16, 19, 24), on "something of elephant". In this draft there are no two white frames. | UNSUPPORTED. The frames mark where the head's part is larger than 0.28 in size, in the first 24 of 1,024 numbers. The voice never says so, and 0.28 is a choice. A viewer reads: elephant is in these eight. In fact all cells change. Take the frames away, or light each cell by how much it changed. |
| 3 | mix 6, the arch and the list | The mix (24 cells) goes through the arch `3 mix` and comes out as other cells. | TRUE BUT CAREFUL. They are another list: the learned step makes 1,024 numbers of the 64, and 15 other heads and a normalization follow. Put the groove in, or add to `under.md`: "The mix goes through one more learned step, and 15 other heads add to the same list." |

## Should change

| Where | What | Why |
| --- | --- | --- |
| swap 2 to 6 | The light of elephant is warm, the light of camel is blue and white | TRUE BUT CAREFUL. The color says whose value it is, and the series says warm is plus and cool is minus. Both values have plus and minus cells. Use one color for both, or say in one word that it only names the value. |
| hook 5 | Under "ChatGPT uses attention, too" a field of little theaters, each with a drawing | TRUE BUT CAREFUL. It is the field of 128 x 126 (Llama 3.1 405B), and the drawings are invented. No number and no caption claim that it is ChatGPT. Keep it without a number. |
| compare 1 to mix | The ribbon under trunk is the list from the table. The ribbon at mix 6 is the list as it comes into layer 2 | TRUE BUT CAREFUL. `under.md` says it. The query and the key are made from the second one. |

## Checked

| Picture | Verdict |
| --- | --- |
| 7 tokens, seven ribbons (first 24 of 1,024, row times 32), -0.09 0.80 0.21 -0.37, the other two sentences with the same ribbon | TRUE |
| query 1.3 1.9, keys, 8.58, -0.57, 8.01, all seven scores, pillars as high as their score (a small base for 0.1) | TRUE |
| Seven lamps all equal at "Your guess" | TRUE: the guess, and no share is claimed |
| Brightness of lamps: 0.035 + 0.032 x percent, so 99.1 is full and the others are near dark. 1,000 sparks by the rule of `shared()`: 990 for elephant, the others 1, 1, 1, 3, 0, 4 (sum 1,000) | TRUE |
| 99 %, 100 % bar, 99.1 % plate, 0.1 to 0.4 % | TRUE |
| ways from each lamp to trunk: elephant a double rail, hairs for the others | TRUE BUT CAREFUL: trunk's own share (0.3 percent) has no way |
| Cells in the true colors (warm plus, cool minus, scaled by the size), first 24 of the 64 of each value | TRUE |
| Near shot of 2.43, 99.1 % plate, 2.41, falling strip, `the other six: 0.00` | TRUE (0.9906 x 2.43 = 2.41) |
| `mix: a list`: 24 of 64 of the mix | TRUE |
| swap: elephant's and camel's cloth in each other's lamp, 99 % and 97 % stay, channels as wide as the weight | TRUE |
| `100 %, shared by six`: 11.3, 7.0, 7.8, 30.6, 3.8, 39.6 (sum 100.1 after rounding), dark lamp of elephant, six lamps and lines as bright and as wide as their shares | TRUE |
| `mix: another list`: first 24 of the mix with the cut | TRUE |
| 49 connections: seven arcs from each token, seven loops, 49 windows | TRUE |
| `96 heads x 49 = 4,704`: 6 rows of 16 houses, panes = the weights of `heads.json` (the first house is layer 1, head 1), our house is layer 2, head 5, red pane = trunk takes from elephant | TRUE |
| `1 changed the translation`, the cloth with the tree | TRUE |
| recap doors: scores as bars, then 99.1 and near nothing, elephant's value and its way to trunk | TRUE |
| `You are my nose.` | A picture, as in Delta 5 |

Frames: `attention-2-facts/draft-1201-b/` (each 3 s), `-c/` and `-d/` (closer).

# Delta 7

This check is of script 9 (`script.json` 03:09:35, sha256 d89a4f5db5c3), `labels.py` 03:10:09, `storyboard.md` 03:14:59, `under.md` 03:14:46 (the same as in `meta.json`). No run file has changed. I read the changed beats and the pages. Two lines must change. Runs are not needed for them: the numbers are in `trunk.json`.

## Must change

| # | Where | Old | New | Why |
| --- | --- | --- | --- | --- |
| 1 | compare 5 | "The period has small areas: a score of 0.1." | "At the period, nearly all is taken away: a score of 0.1." | FALSE as a cause. The first area of the period is 1.43, as large as that of `An` (1.43, score 1.2) and larger than that of `has` (1.04, score 0.7). The second one, 1.33, takes it away. The label `period: 1.43 - 1.33 = 0.1` and the picture are right. |
| 2 | compare 2, voice and label | "Both are lists; we show two numbers of each." Label `two numbers of each list` | "Both are lists; we show the two numbers that decide." Label `the two numbers that decide` | FALSE. 1.3 and 1.9 are not two of the 64 numbers of the query (the nearest are 1.255 and 1.927), and 6.6 is not one of elephant's key (its largest is 3.947). They are the numbers after the lists were turned and scaled. "Two numbers of each" also lets a listener think that 8 is a part of the score, and it is the whole score. Script 8 had it right. |

## Should change

| Where | What | Why |
| --- | --- | --- |
| swap 1 | "A camel has no trunk." to "A camel has no such nose." (label, too) | TRUE BUT CAREFUL. In English a trunk is also the torso, and in French `tronc` is, too (`under.md`). A camel has a torso, so the sentence and the odd answer are both open to it. |
| `sources.md`, share 4 | "for trompe 24.5 percent" | 24.5 is the chance of the three tokens "une trompe.", not of one next word. Do not show it as the chance of `trompe`. |

## Checked

| Line | Verdict | Note |
| --- | --- | --- |
| same 2 "This list alone cannot say which trunk. So our elephant has no trunk yet. ... All seven lists go into step one" | TRUE BUT CAREFUL | "No trunk yet" names the picture. The lists enter after layer 1 (`under.md`). |
| compare 1 "think of a question ... think of a label" | TRUE BUT CAREFUL | Comparison, one time |
| compare 3 "gives an area. When both are large, the area is large: a match" | TRUE BUT CAREFUL | 1.3 x 6.6 = 8.58 against 1.04 for `has`. Two large negative numbers match, too. |
| compare 4 "a small area, taken away. Together, the score is 8" | TRUE | 1.9 x -0.3 = -0.57, 8.01. All areas in one scale: 8.58, 0.57, 1.43, 1.33. |
| compare 6, share 1 "Each lamp is one share" | TRUE | |
| share 4 "how much trunk takes, not which word comes next" | TRUE | |
| mix 5, mix 6 "from all seven lists the translator picks the French word" | TRUE BUT CAREFUL | The part that writes reads the seven lists (after four more layers) and the French words that it has written. With elephant's list blocked it wrote "Un homme a une trompe." |
| swap 0, 2, 5, 6 | TRUE BUT CAREFUL | "its usual word in such sentences" holds: 79 of 117 things (search 81), 85 of 100 with people and animals. |
| cut 2 "its usual word again" | TRUE BUT CAREFUL | The same |
| scale 0 "learned in training, and is the same for each sentence" | TRUE | Lesson, model card |
| scale 1 "49 ... 96 heads: 4,704 connections", scale 2 | TRUE | The storyboard has one pane at a time, then one house at a time. |
| `under.md` | TRUE | All items, with the learned step and the 15 other heads |

# Pictures, draft 3 of 2026-12-01

This check is of `dist/attention-2-draft.mp4` (06:54, 359.9 s, 768 px) with script 10 (sha256 67aada945928), `lib/` and `data/` of 05:53. I read all 20 sheets and took closer frames through `one.py`. `three.py` was run again and gives a byte-identical `three.json`. The three points of the last time: brackets are out (the cells light by how much they changed, as `ADDS`), the learned step and the 15 heads are in `under.md`, the wave is new and needs line 1.

## Must change

| Time | Verdict | What the picture says | Smallest fix |
| --- | --- | --- | --- |
| 5:30 to 5:34 | MISLEADING | Cut, in order: 49 panes of one house (layer 2, head 1), three whole houses, 29 panes of ours, and the hit. That is about 225 cuts of 4,704 (`FIRSTHOUSE` 1.26 s, `EACHHOUSE` 0.22 s, 3 houses). Then the search stops. The rest of the wave starts only 1.6 s later, behind the cloth. The label and the voice say 4,704, so the picture shows "we stopped when we found it", and "only this one" needs all 4,704. A whole house at a time (49 cuts) is accepted as a fast count. | Let the wave run over all 96 houses (about 0.02 s each) before the red pane stands still, or add the counter `4,704 of 4,704` under the label before `1 changed the translation`. |
| 2:33 to 2:42 | MISLEADING | All seven lamps glow fully and equally (`even` = 0.95) at `1 lamp = 1 share` and `100 %`, and the label says a lamp is a share. A viewer reads seven equal shares of 14 percent. Later brightness is the share. The storyboard has them "all equally dim: no share is shown yet". | Lower `even` to about 0.3 until "99 percent". |

## Should change

| Time | Verdict | What |
| --- | --- | --- |
| 2:04.5 | TRUE BUT CAREFUL | After the cut the area is 8.0 (6.16 long), and the tile `6.6` is still full length beside it. 1.3 x 6.6 is 8.58. Fade the tile with the cut. |
| 2:31 | TRUE BUT CAREFUL | Lamps come up on "A rule", the storyboard says "Each lamp is one share". They are dark then, so nothing is claimed. |

## Checked

| Picture | Verdict |
| --- | --- |
| 1.3 by 6.6 = 8.6 (8.58), 1.9 by 0.3 = 0.6 dark, 8.6 - 0.6 = 8.0, column 8.0 at one scale with all columns (1 unit wide, as high as the score, `S` = 0.55) | TRUE |
| Elephant and `has` as a tall and a low column (8.04 and 0.72) at 1:46 to 1:49 | TRUE |
| Period 1.1 by 1.3 and 1.9 by 0.7, the second takes nearly all (1.43 - 1.33), 0.1 column | TRUE |
| Dark area falls with the piece it takes, same scale | TRUE |
| 0.1 to 8.0 on the plates and in the pillars | TRUE |
| Amber columns: 100 percent as high as 8.1, 99.1 and 0.4 beside 8.0 and 2.5 | TRUE |
| `1 lamp = 1 share` bright as 99.1 at elephant, others dark (after the reveal) | TRUE |
| Six small drops from the six lamps into the mix (0.9 percent together, thin) | TRUE |
| `99 % of 2.43 = 2.41`, `the other six: 0.00`, `mix: a list` | TRUE |
| Cut: lamps (not shutters), `100 %, shared by six`, 11.3, 7.0, 7.8, 30.6, 3.8, 39.6, amber heights in that ratio, elephant dark, lines as wide as the shares | TRUE |
| `mix: another list` | TRUE |
| Swap: camel's slide goes into elephant's lamp (4:19 to 4:21), elephant's slide into camel's lamp (4:36), 99 % and 97 % stay, the two tests one after the other | TRUE |
| The head as a machine: the word in the middle of the frame makes its query, key and value, the first 24 of 64, of layer 2 head 5, three sentences, frame unchanged | TRUE. The end mark is not shown, as in the plates |
| `head: one set of queries, keys, values`, `learned in training, the same for each sentence` | TRUE |
| 49 arcs (seven from each token, seven loops), 49 windows | TRUE |
| 96 houses, 6 rows of 16, our house layer 2 head 5, red pane = trunk takes from elephant (row 5, column 2) | TRUE |
| `1 changed the translation`, the cloth with the tree | TRUE |
| Recap: query over seven keys, blue column for elephant, blue bars = the seven scores (1.2, 8.0, 0.7, 0.8, 2.2, 0.1, 2.5) that become amber (99.1 and near nothing) at `attention weight`, elephant's value to trunk | TRUE. The voice says "turns each score into an attention weight" |
| All seven lists go up and become `trompe` | TRUE BUT CAREFUL, as Delta 7 |
| Dotted trunk at "no trunk yet" to mix 6 | TRUE |

Frames: `attention-2-facts/draft3-a/`, `draft3-b/`. Not checked: the sound.

# Delta 8

Script 11 (sha256 d1173cbf3d03), changed sentences and labels only. One line must change.

| Line | Verdict | Note, smallest change |
| --- | --- | --- |
| compare 4 "Second times second: minus a small area, taken away. Together, the score is 8" | FALSE as it is heard | It is a double minus. "Minus" names the product (-0.57), "taken away" names the same step again, and a listener who does the sum gets 8.58 + 0.57. The picture and the label (`8.58 - 0.57 = 8.01`) are right. New: "Second times second is below zero: a small area, taken away." Or drop "minus". |
| compare 1 "a question in numbers, not words", "a label in numbers", labels | TRUE | Comparison, one time |
| mix 4 "The first number of elephant's value is 2.43; trunk gets 2.41. The other six add almost nothing" | TRUE | 2.411 for the whole head. The number is the first of 64. `99 % of 2.43 = 2.41` is a label. |
| mix 6 "The translator takes all seven lists through steps that we skip, then picks the French word", label | TRUE | Four more layers, then the part that writes |
| swap 0 "How do we know the key decides how much, and the value what?", label | TRUE BUT CAREFUL | The key alone is not tested. Query and key decide how much (swap 6). Optional: "How do we know what the key decides, and what the value?" |
| scale 0 "one head: numbers that make queries, keys, and values. Learned in training, the same for each sentence", labels | TRUE BUT CAREFUL | Those numbers make them. A head also compares, shares and mixes, and has one more learned step. Keep. |

# Pictures, draft 4 of 2026-12-01

This check is of `dist/attention-2-draft.mp4` (10:19, 359.8 s) with script 11 final (sha256 5f024d95c8bb), `lib/` of 10:21, `data/dials.json` of 09:35. Only what is new in the pictures. `dials.py` was run again and gives a byte-identical file. I read sheets 8 to 19 and took closer frames through `one.py`. I did not read sheets 1 to 7 and 20, because the new things are not there. The two points of draft 3 are fixed: the wave runs over all 4,704 with a counter, and the lamps are dim (`even` 0.30) until 99 percent.

## Must change

| Time | Verdict | What | Smallest fix |
| --- | --- | --- | --- |
| 2:50 to 2:53 | MISLEADING | The columns of elephant and `end` turn from scores (8.0, 2.5) into shares (99.1, 0.4 percent), and both stay blue. Blue is the score in the whole film, so a viewer sees that the score of `end` falls to nothing and that of elephant does not move. In draft 3 the shares were amber, and after the second cut (4:58) they still are. | In `ices()` of `fx.ts` use kind 3 (amber) again when `w >= 0.5`. |

## Should change

| Time | Verdict | What |
| --- | --- | --- |
| 5:09 to 5:17 | TRUE BUT CAREFUL | 8 dials in each row are the first 8 of 65,536 learned numbers (64 x 1,024) for query, key and value, scaled to the largest of 10. They do not move, which is right. Nothing says that 24 dials are not the whole head. Add to `under.md`: "The dials are 8 of 65,536 numbers for each." |
| 2:58 to 3:16 | TRUE BUT CAREFUL | The tube of light runs from elephant to trunk before the value exists ("how much trunk takes", "what does trunk take"). The light means information everywhere else. The storyboard has the ways empty until mix 2. |
| 5:30 to 5:33 | TRUE BUT CAREFUL | The house of ours is the last of 96 and our pane the last of 49, so the hit comes at 4,704. In the run it is number 1,010. The voice does not say an order. In the fast part a whole house (49 cuts) is dark for 1/55 s. |

## Checked

| Picture | Verdict |
| --- | --- |
| Columns of one width, height = score (8.04, 2.45, 2.19, 1.20, 0.82, 0.72, 0.10), areas before them at their own scale | TRUE |
| Areas, 8.6 to 8.0, period, `6.6` tile gone when 8.0 stands | TRUE |
| Lamps dim and equal at the guess, full at 99 percent, dark for the six | TRUE |
| Counter 2 to 4,704, gold pane = layer 2 head 5, trunk takes from elephant, cloth gets the tree | TRUE |
| Glass 2.43 fills to 99.06 percent, 2.41 leaves, plate 99.1 % | TRUE |
| Six drops, `the other six: 0.00` | TRUE (0.001) |
| `mix` strip along trunk's list: the cells change by what the head adds (`ADDS`), then light by how much | TRUE BUT CAREFUL: the strip is 24 of 64, the list 24 of 1,024, with a learned step between (`under.md`) |
| Words `elephant` and `camel` on the strips: camel's strip goes into the elephant sentence, elephant's strip into the camel sentence, 99 % and 97 % stay | TRUE |
| Whirl of snow at `seven lists > more steps > French word` | TRUE (a picture of what is skipped) |
| Second cut: shutter, light stops before trunk, 99.1 % falls, six shares 11.3, 7.0, 7.8, 30.6, 3.8, 39.6, amber columns in that ratio | TRUE |

Frames: `attention-2-facts/draft4-a/`.

# Pictures, draft 5 of 2026-12-01

This check is of `dist/attention-2-draft.mp4` (14:13:46, 359.8 s) with script 11 final (sha256 5f024d95c8bb). I read all 20 sheets of `viewers/attention-2f/` and closer frames through `one.py`. The files in `lib/` are of 14:17:29, which is newer than the draft, so where I name the code it can differ from the picture. No run is new.

The points of draft 4 are fixed: the shares are amber, the ways are empty until "takes", and `under.md` has the dials. All 4,704 cuts are counted first, and the gold pane comes after that.

## Should change

| Time | Verdict | What | Smallest fix |
| --- | --- | --- | --- |
| 5:37 to 5:48 | MISLEADING (mild) | The voice says "each key" and "each score". The picture has one key (6.6, -0.3) and one score (8.0). This one score goes into the second door and becomes 99 %. Softmax needs all seven scores: 8.0 is 99 percent only because the others are 2.5 or less, and one score alone gives 100 percent. Draft 3 had all seven. | Let the six other scores stand as small columns beside 8.0 (2.5, 2.2, 1.2, 0.8, 0.7, 0.1) and go into their lamps with it. |
| 2:34 to 2:40 | TRUE BUT CAREFUL | SOFTMAX has one letter for each lamp, and each score falls into its own lamp. The bracket `100 %` under all seven carries that they share. | None |

## Checked

| Picture | Verdict |
| --- | --- |
| Named words bright | TRUE. No claim of its own |
| Ice 8.0 and 2.5 melt into amber 99.1 % and 0.4 %, each with its number (100 percent is as high as 8.1) | TRUE. Two scales, and the plates say which |
| Lamp of elephant is the second of seven, full at 99 % | TRUE |
| Ways: outlines, a band for elephant and hairs for the others, empty until "Trunk takes" (3:18) | TRUE |
| Light of the value: warm and cool grains, into the block `trunk` | TRUE |
| Query held under the key of `An`, then elephant, then `has`, the 62 other numbers dim (zero in the query, not in the keys) | TRUE |
| Areas 8.6, 0.6, 8.0, the `6.6` tile gone at 8.0, period | TRUE |
| Doors of the hook (blocks, seven equal plates, a value) | TRUE. No share is claimed |
| Three doors at the end: 8.0 column, second lamp, `99 %` block, elephant's value, light to trunk | TRUE, see the first line |
| Elephant alive at the start, no trunk from "no trunk yet" to "picks" | TRUE |
| Counter 1 to 4,704, then the gold pane | TRUE |
| 49 arcs, dials, swap strips, second cut, 11.3 to 39.6 percent | TRUE, unchanged |

Frames: `attention-2-facts/draft5-a/`. Not checked: the sound.
