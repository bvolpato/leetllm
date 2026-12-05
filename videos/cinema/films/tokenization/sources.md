# Sources

The machine of the film is `Qwen/Qwen3-0.6B`, float16 on the GPU of a laptop, greedy, seeds fixed. The numbers are in `data/facts.json`, which `data/facts.py` builds from `press.py`, `cut.py` and `corpus.py`. `hook.py` and `count.py` are checks. "Lesson article" is the edition of commit `2424373f` of this repository. The lesson has changed since, and the sentences in quotation marks are not in the present edition.

## Each line of the script

| Line | Run or source | What it gives |
| --- | --- | --- |
| hook 0 "writes perfectly" | `hook.json` | Asked to repeat the word, it gives piece 72,600. A piece has no letters to get wrong |
| hook 0 "misspells" | `cut.json`, `hook.json`, `plain.json` | It stands on the frame that hook 1 says: eight spelled words, then this one. `s t e r r i n g r`, and 0 of 20 with other sets of eight. It is not a claim about each question. Ten plain questions: 3 right, 3 with wrong letters, 4 that only repeat the word. In the thinking mode: 7 right, 3 that only repeat the word, and none with wrong letters |
| hook 1 "Show it eight words, spelled out" | `cut.json`, `hook.json` | The eight examples are gauche, heavy, perimeter, reign, exhaust, intense, staged, expansion, each as one piece with its letters. Then the word: `s t e r r i n g r`. With 20 other sets of eight: 0 of 20 |
| hook 2 "Nobody gave it the letters", hook 3 | `press.json` | The word goes in as `[72600]`. In its training the machine can have met the letters: the line is about this question |
| pieces 0, 1 "the only part that goes in" | Lesson article | "it selects a row of a learned embedding table" |
| pieces 2 "a hundred and fifty-one thousand" | `press.json`, Qwen3 report | 151,669. The report: "a vocabulary size of 151,669" |
| press 0 "Nobody drew the lines. They were counted." | Sennrich 2016, 3.2 | "We iteratively count all symbol pairs and replace each occurrence of the most frequent pair". People choose the text, the size and the rule. The film says so at the end ("what somebody counted") |
| press 1 "Every byte there is" | `press.json`, Qwen3 report | 256 base pieces, "byte-level byte-pair encoding" |
| press 2 | Sennrich 2016, 3.2 | As for press 0 |
| press 3 "Six castings later" | `press.json` | `e`+`r` is join 6, `s`+`t` is join 12. This is the order of the merge list of the model. Who counted which text for it is not published |
| press 4 | `press.json` | 151,387 joins |
| press 5 | `press.json` | ` straw`+`berry` is join 72,345 |
| times 0 | Eddy 1928; Walter, May 1784 and 7 May 1785 | "also used it for a few years in printing 'The Daily Universal Register' (first issued January 1, 1785)". The letters are cemented, not cast in one piece: "a Foundry where I am cementing my Letter". The eight cases hold "simple words, with & without the conclud'g Letters", and "one case has every Termination". On the common and the rare: "I have therefore reduc'd the Fount considerably by taking out all Words not in common Use [...] I take up the Words least in Use by Syllables." That was a later arrangement, so the film says no "first case" |
| times 1 | Walter, 29 December 1783 | "both by an alphabetical & numerical arrangement [...] The numerical Fount will be particularly useful in the dead Languages, as a numerist only is requir'd to know the Subject, the Compositor having Numbers before him, & therefore may be ignorant of what he composes." A plan: I found no sign that it was made |
| times 2 | Eddy 1928, Walter 18 July 1789 | "The logographic process was not a success". "the Times (formerly the Universal Register) a daily paper which is still printed chiefly Logographically, I will till the Founts are worn out" |
| seam 1 | `cut.py`, `plain.json` | The two prompts decode to the same string (asserted for 21 words). With the examples whole and the word alone cut into letters: the word is right, and 198 of 200. So it is the cut of the word, and not of the examples |
| seam 2 | `cut.json`, `hook.json` | Right, and 20 of 20 with other examples |
| seam 3, 4 | `cut.json` | 81 and 198 of 200 |
| seam 5 "by heart" | By logic | The letters of these 81 are not in the input, so they come from what the machine learned. How it learned them, the film does not say |
| bill 1, 2, 3 | `press.json` | 33 and 376 pieces, 11.4 times |
| bill 3 "no piece of their own" | `hook.py` | 144 of 232 letters are cut. For 142 of these the vocabulary has no piece of the letter (ၼ, two times, has one) |
| bill 3, the letter that breaks in three | `splinters.json` | The letter of the picture is letter 115 of the article, ၶ (U+1076). Its three bytes go to pieces 86,089, 223 and 114, one byte in each, and 86,089 holds the space before it too. Of the 232 letters, 88 are whole, 140 are cut in two and 4 in three |
| bill 3 "many services charge by the piece" | Claude API prices, Petrov 2023, 5.1 | "$5 / MTok is $5 for every million tokens" (read 2026-11-29). "One pricing approach, employed by OpenAI at the time of writing, is to charge per token" |
| bill 4 | `corpus.json` | 657 is each byte of the article without its 13 spaces: no join of the English pile helps |
| bill 5, 6 | `pages.json` | A pile of a hundred pages of 4,000 characters, each of whole words, and 2,000 joins. One page of the hundred is Shan: 657 falls to 163. English 40 and 40. The film shows the pile that was fixed before the runs. Nine other piles: 142 to 160, so the film shows the weakest fall. English there: no piece more in four, one in four, two in one. Pages of 2,000, 3,000 and 6,000 characters: 160, 160 and 159 |
| bill 7 "In our case, most of that price" | `pages.json` | Of the 617 pieces that the Shan has over the English, 494 go. The line says "in our case", because the run is this toy and not the model of the film |
| end 1 | Lesson article | As for pieces 1, for text. A model that gets pictures sees letters in them |

## Read for this film (2026-11-29)

- Sennrich, Haddow and Birch, "Neural Machine Translation of Rare Words with Subword Units", arXiv 1508.07909v5: all of the text. "BPE [...] is a simple data compression technique that iteratively replaces the most frequent pair of bytes in a sequence with a single, unused byte. We adapt this algorithm for word segmentation."
- Petrov, La Malfa, Torr and Bibi, arXiv 2305.15425: sections 1 to 8 and appendix A. Not read: the end of appendix B (dialects) and the tables of appendix C, but for the rows of Shan. Shan: 15.05 with the tokenizer of ChatGPT and GPT-4, 18.76 with GPT-2, 3.94 in plain bytes (FLORES-200, 2,000 sentences). "There are two sources of multilingual tokenizer disparities. First, there are natural differences in the number of characters [...] Second, the UTF-8 standard uses different number of bytes". Also: "simply training a subword tokenizer on a balanced dataset is also not sufficient".
- G. S. Eddy, "Correspondence between Dr. Benjamin Franklin and John Walter", Proceedings of the American Antiquarian Society, 1928, with all the letters: pages 349 to 363 of the [scan](https://americanantiquarian.org/sites/default/files/proceedings/44806829.pdf).
- The lesson article, both editions. Qwen3 report, arXiv 2505.09388: the paragraph on the tokenizer and the start of 3.1 only.
- Text: UDHR in Unicode (eric-muller/udhr), text8, Shan Wikipedia (dumps.wikimedia.org, latest on 2026-11-29). Wikipedia on logographic printing was seen as a summary, and no line stands on it now.

## Limits

- One small model. A larger one spells better. In the film it is always "this machine".
- With letters as pieces, spelling is near to copying. That is the point of the pair, and not a feat.
- The cut does not repair all. Third letter: 53 right as one piece, 32 as letters. Counting a letter: 114 and 121 of 200, with "one" as the answer almost each time. So the film does not count the r.
- The machine can spell the word in other frames: 3 of 10 plain questions, and 7 of 10 in its thinking mode (`plain.json`). The film names the frame in which it fails.
- `pages.py` is a toy: 2,000 joins, and English without capitals and marks in the pile and in the test. One page in a hundred is counted in characters. In bytes it is 2.8 in a hundred, because a Shan letter has three bytes (11,242 bytes for 4,000 characters).
- The pile in the picture is 100 sheets of 4,000 characters, which is the size of the run. The top sheet has words of the pile from the article on albedo, at character 8,388 of text8 (`pile.py`). The Shan sheet is from the director, who says that it shows lines of the first 4,000 Shan characters: I did not check that.
- One single Shan letter in each hundred letters, which an earlier cut drew and said, is another experiment: 221 to 223 in five piles of mine, with one piece more for English in four of them (`strewn.json`). The critic has 223 to 229. So the film says "one page in a hundred", and the picture must be a page. Why it differs was not tested.
- `corpus.json` holds the earlier runs by share of characters, with Shan in one block: a hundredth 163, a tenth 96, a half 74, Shan only 58 with English at 106. Over all 30 articles, a hundredth: Shan 34,770 to 8,648, English 2,025 to 2,044.
- The bytes are a cause too: the article has 670 bytes in Shan and 170 in English, 3.9 times. So "most of that price", and not all of it. The run says nothing about how Qwen was counted.
- 11.4 times is one sentence and one tokenizer: Burmese 400 pieces, Hindi 173, Portuguese 50.

## Pictures (from the director)

What the pictures show that is not a measurement or a source:

- **The page of the count** (0:54) is real text, and it is a selected page. `data/page.py` takes 96 words of text8 in which `er` stands together most often (25 times, and the next pair 17). I looked for such a page. Of 35,584 pages of 96 words, `er` is alone in the first place on 3,338 (9.4 percent), and `th` on 10,718. The order of the joins in the film is from the merge list of the model, and not from this page. A pair is counted inside of words only.
- **The counter** starts at 151,387, the number of joins, and runs back to nothing. Then it goes through the real joins of `strawberry`: 6, 12, 352, 360, 417, 5,145, 15,102, 29,752 and 72,345. Between two of them it runs at a speed that I chose. Join 102 puts the space before `st`, and has no picture.
- **The case of 1785** (1:17) has 48 words and endings that I chose, 20 of them free of dust. The words are not from the list of Walter. The share without dust (20 of 48) stands for no number.
- **`strawberry` in syllables** (1:26) is a drawing of the method. No source says that Walter cast this word.
- **The feet with numbers** (1:28) have the ids of Qwen3 for the sentence of Walter. His numbers are not known.
- **The numbering box** is an invented machine. `72600` and the ten ids of the cut (274, 83, 81, 64, 86, 65, 68, 81, 81, 88) are real, and the first one is the letter with its space.
- **The wall** has rows of 49 holes on each side, and the number of a hole is its place. 1,548 columns of two sides are 151,704 places for 151,669 pieces, so the last column has 35 places too many, far away in the mist. About one hole in 29 is drawn empty, for the look.
- **The Shan faces** are the part of the line that the bytes of a piece cover. A byte has a third of the width of its letter, so a splinter is a drawing of bytes. The numbers on the ends of the 33 and the 376 slugs are the real ids. The small cases have no ids, so their ends are blank.
- **The eight strips** (0:05) are the eight words of `cut.json`, in the order of the run. In the prompt they are spelled after the word. The strips show the spelling only.
- **The letter that breaks** (2:34) is letter 115 of the article, with the numbers of its three pieces. 4 of the 232 letters go in three pieces, and 140 in two. The place of the two breaks is a drawing: each byte has a third of the width.
- **The plates 50, 100 and 200** (2:28) stand at those places of the row.
- **The pile and the case** (2:39 to 3:05): the pile has a hundred sheets, and the Shan sheet lies at the place that `pages.py` gives it (page 50). The top sheet has words of the albedo article, which is in the pile and is not its first page. The six lines of the Shan sheet are from the first 4,000 characters of the Shan part. The pile is drawn smaller than its text: a sheet of 4,000 characters has more lines. The case has the 40 English pieces of the sentence, and not the 2,000 joins.
- **The tray of 200** (1:58): `neger`, word 15, is a slur in other languages. Its face has no letters, and its place is out of the frame. Its two results are in 81 and 198. `nuisance` and `writing`, the two words with a wrong spelling as letters, changed places with two others, so that the camera sees them stay dark.
- **The price that burns** (3:00) is the paper with 657.

- **657 to 163** is the weakest fall of the ten piles of `pages.py`. The critic ran other piles with code of his own: 155 to 166, and English had 40 pieces, or one more in five of eight runs.
