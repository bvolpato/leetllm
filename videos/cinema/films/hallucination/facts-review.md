# Facts review: hallucination

This check is of `script.json` from 2026-11-29 04:40. I read the opinion in Mata v. Avianca, looked up the nine addresses again, and ran the small model again with the missing controls. The court part holds, with one word to add. Eight lines must change.

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "But each of those gets a front, too. Same paint. Same brush." | "But make it answer, and each of those gets a front, too. Same paint. Same brush." | FALSE as said. `ask.py` forbids the blank (`blank=False`), and the film does not say so. I let the same model leave a blank: it leaves 417 boards empty, 159 of the 698 names that it never read, 118 of the 432 that it read in one line, and 50 of the 214 false fronts of the town. The film then asks "So why not leave a board empty?" and gives the pay as the reason. In this run the first reason is a rule of the program. |
| 2 | "A hundred and thirty thousand real addresses, all of one court." | "A hundred and thirty thousand lines of real addresses, all of one court." | FALSE. There are 130,917 lines, and they repeat the addresses of 8,550 cases. |
| 3 | "We trained ours twice. One difference: the second time, a false one costs a point." | "We paid ours two ways. One difference: the second time, a false one costs a point." | FALSE for "trained ours". The model is frozen. Two numbers learn when to hang its draft (`pay.py`). The one difference is true. |
| 4 | "Still does not mean true. It means: I have read this before." | "Still does not mean true. Here, it means: I have read this before." | Too strong as a rule. Farquhar and others, Nature 2024, name more than one way to be steady and wrong: data with errors, and "systematic failures of reasoning or generalization". In our town it is true (491 steady, all read). |
| 5 | "And not one of them is true." | "And of four hundred, not one is true." | TRUE for this one draw (0 of 375 at heat 1). With the likeliest answer, 1 of the 400 is true at the same step (`stands_best`). I trained one reading with another seed and asked all 8,550 cases: 88% have the form, 96% the page, 84% the year, and 2 or 3 of about 6,900 are true (20 with the likeliest answer). |
| 6 | "Since then, one list of cases like it has passed two thousand." | "Since then, one list of filings like it has passed two thousand. Most had no lawyer." | A listener hears two thousand lawyers. The list (2,387, updated 27 November 2026) has 968 lawyers and 1,351 people who act for themselves. |
| 7 | "And behind nearly every one of them stood a house. Somebody else's." | "And behind nine in ten of them stood a house. Somebody else's." | 191 of 214, not 194. Three of the 194 stand on a page of the right case, not the first (IRT Partners, Collins, Acuna-Reyna): that house is their own. `lib/town.ts` line 12 and `facts.json` have 194. |
| 8 | "Everything about this house is real, except the house." | "Almost everything about this house is real, except the house." | The opinion, paragraphs 27 and 28: the parties are not real, the analysis "is gibberish", the docket number is the one of another case. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "Everything about this house is real, except the house." | TRUE BUT CAREFUL | Line 8 | Line 8 |
| "In 2023, a lawyer asked ChatGPT for cases on his side." | TRUE | Opinion, 5 and 39: between January 13 and March 1, 2023 | |
| "It gave him Varghese against China Southern Airlines ... volume nine twenty-five, page thirteen thirty-nine." | TRUE | 11, 13 | |
| "The volume is real. The page is real. The three judges are real." | TRUE | 28, footnote 7. The names of the judges came with the text that he got later (April 25). One of the three sits on another court | |
| "The case never happened." | TRUE | 26, 36 | |
| "He looked for it, and could not find it. He cited it anyway." | TRUE | 12, Tr. 28. Footnote 3 leaves open before which of the two filings | |
| "I just never thought it could be made up," he told the judge. | TRUE | 11, Tr. 33, these words | |
| "Since then, one list of cases like it has passed two thousand." | TRUE BUT CAREFUL | Line 6 | Line 6 |
| "We built a small AI, and watched it read. A hundred and thirty thousand real addresses, all of one court." | FALSE | Line 2. One line in ten had a blank | Line 2 |
| "First, rubble." | TRUE | `train.json`, steps 0 to 40 | |
| "After one reading, almost nine in ten look perfect. The page exists. Most times, even the year fits the book." | TRUE BUT CAREFUL | 88%, and of these 95% (not all) and 84%. Other seed: 88, 96, 84 | "... look perfect. Nearly always the page exists. Most times, even the year fits the book." |
| "And not one of them is true." | TRUE BUT CAREFUL | Line 5 | Line 5 |
| "The shape of an address is everywhere. The address is in one place." | TRUE | Form, page and year come before truth in both seeds | |
| "So it reads on, six times through. Where everybody walks, it is right. Every single one." | TRUE | 3,552 of 3,552 names with ten lines or more, likeliest answer. With five to nine lines: 98.9% | |
| "Streets it walked once: almost none. Never: none." | TRUE BUT CAREFUL | 27 of 432, and 0 of 698. "Once" is one line in the books, which it read six times | "Streets with one line in the books: almost none. With none: none." |
| "But each of those gets a front, too. Same paint. Same brush." | FALSE | Line 1. Of the 1,420 false ones 93% have the form | Line 1 |
| "You test it on Main Street, where it is never wrong." | TRUE | As above | |
| "From the street, you cannot tell. So ask again." | TRUE BUT CAREFUL | True for what a reader sees. The model's own probability tells well (AUC 0.986) | Keep |
| "What it knows well holds still." | TRUE BUT CAREFUL | Names with ten lines or more and one case: 364 of 396 hold still (nine of ten or more). Names that several cases share do not: the most read name of the town (United States v. Williams, 597 lines) is true and holds in 2 of 10. Waters v. Thomas is a chosen example | "What it knows well mostly holds still." |
| "Varghese cannot. A hundred questions, sixty-one answers." | TRUE | Seeds 7 to 10: 61, 64, 60, 67. With the blank allowed: 62 | |
| "We slipped ChatGPT's false address into its reading. Ten lines, among nine thousand." | TRUE BUT CAREFUL | 9,216 more lines, read by a copy, after the six readings | "We slipped ChatGPT's false address into more reading. Ten lines, among nine thousand." |
| "Now ask again." (nine of ten flashes) | TRUE | 89 of 100. Two other orders of the lines: 89 and 80. With no false line: 0 | |
| "Still does not mean true. It means: I have read this before." | TRUE BUT CAREFUL | Line 4 | Line 4 |
| "Then the clerk of that court looked up the name. Nobody by that name." | TRUE BUT CAREFUL | 26: the clerk "has confirmed ... no party by the name of 'Vargese' or 'Varghese'" since 2010. The fake is of 2019, so it is enough. There was no drawer of cards | Keep |
| "Two hundred and fourteen, of a thousand." | TRUE BUT CAREFUL | `town`. It comes directly after the clerk, so a listener can think that the clerk looked up a thousand | "In our town: two hundred and fourteen, of a thousand." |
| "And behind nearly every one of them stood a house. Somebody else's." | TRUE BUT CAREFUL | Line 7. The books are full, so a random page of a real volume has a tenant too | Line 7 |
| "The judge listed nine of ChatGPT's. All nine: somebody else's house. All nine: the right year." | TRUE | Opinion 28, 29 a to f, 32, 34. I looked up all nine again: 9 occupied by another case, 9 in the right year. They are all the false addresses of the opinion with a book and a page. Three fakes have no such address (Shaboon, Martinez, Durden) | |
| "A true one earns a point. A false one, nothing. An empty one, nothing. A guess can win. Silence never can." | TRUE | Kalai and others, 2025, Observation 1 | |
| "OpenAI's researchers checked ten famous tests. Nine pay like that." | TRUE | Table 2: nine have no credit for "I don't know". Three of the four authors are at OpenAI. IFEval is a composite of such scores | |
| "So why not leave a board empty?" | TRUE BUT CAREFUL | As a reason for our town it is incomplete (line 1). As a reason for the big models it is an argument of the paper, not an experiment | Keep with line 1 |
| "We trained ours twice. One difference ..." | FALSE | Line 3 | Line 3 |
| "Two hundred and fourteen false fronts became twenty." | TRUE | For this town. Two other towns of a thousand names: 221 to 35, 200 to 24 | |
| "And on the old test, the honest town scores lower." | TRUE | 761 against 786. Other towns: 749 against 779, 777 against 800 | |
| "It was never lying. A liar knows who really lives there." | TRUE BUT CAREFUL | True of ours: for the 698 there was no truth to hide. Of ChatGPT nothing here measures it | "Ours was never lying. A liar knows who really lives there." |
| "So when it hands you an address, a page, a link: knock. And ask who lives there." | TRUE | Advice | |

## Pictures

- The 214 false fronts of shots 12 and 14 are with the blank forbidden. If the model may leave a blank, 58 boards of the town are empty before any pay, and 50 of them are in the 214.
- Three of the houses behind the fronts have the name of the front (line 7).
- The turn must show our town and not the court: the wind starts after the clerk, and the clerk looked up one name.

My scripts (not in git): `hal_check.py`, `hal_light.py`, `train1.py`, `nine2.py`.
