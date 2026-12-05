# Sources

One entry for each fact with a name, a date or a number: the claim, the link, and what was read.

## Measured for this film (data/)

All of it is GPT-2 (124M), `openai-community/gpt2`, float32 on the CPU of a laptop, with the prompt `Q. Should I quit my job?` and `A.` on the next line. `data/gpt2.py` and `data/loop.py` make the numbers again.

| In the film | Number | Where |
| --- | --- | --- |
| "Q. Should I quit my job? A." | this is the whole prompt, and 23, 19 and 5 are true for it only. With the bare question the first choice is a new line (45.5%), No has 3.9% and Yes 2.6% | `gpt2.json`, `prompt`; the bare question: measured by the critic and in our first tests |
| "No: twenty-three percent. Yes: nineteen. If: five." | 22.7%, 19.0%, 5.0%, at temperature 1 | `gpt2.json`, `first` |
| 50,257 | the size of the vocabulary of the model | `gpt2.json`, `vocabulary` |
| The ring at "One random number" | the pieces are the odds at temperature 1, in the order of their size: No 0 to 0.227, Yes 0.227 to 0.417, If to 0.467, ... the 48 largest, and dust for the other 50,209. 0.3107 is in Yes. The number was chosen for the film | `gpt2.json`, `first` |
| The three other questions | the first word of GPT-2 at temperature 0.8 and top p 0.9, from the first random number of the seeds 1, 2 and 3: house Yes, lump No, marry No. Nobody should read them as advice | `more.json`, `asked` |
| "No. You can't quit your job. You can't quit your job. ..." | always the largest: the loop goes on for 142 sentences, to the 1,000th token, where we stopped (the critic ran it to the limit of the context: 144 sentences and nothing else) | `loop.json` |
| Cold, 0.1: "six times in seven" | No 85.9%, Yes 14.1%, and 6 in 7 is 85.7%. The seven throws are the first seven draws of seed 7: six times No, one time Yes | `heats`, `scenes/heat.ts` |
| Hot, 2.0 | the largest word has 1.5%, and 10,128 tokens are needed for nine tenths | `heats` |
| "Thankfully mice drink" | the first three tokens of a sample at temperature 2.0 with no fence, chosen from 300 | `hot` |
| 50,237 | 50,257 less the 20 words that stay | `fenced.keep` |
| The stars | one for each of the 50,237. The distance is the logarithm of the odds, and the light is a power of them. The odds of the first 400 and of 900 words of the tail were written down, and the odds between them fall as a power of the rank | `more.json` `first`, `gpt2.json` `tail`, `scenes/fence.ts` |
| "sushi", 1 in 207 billion | 4.8e-12 at temperature 0.8, rank 31,216 | `tail` |
| "together, they win one throw in ten" | 9.73% of the chance is outside the twenty words, at temperature 0.8. Ranks 21 to 50 hold half of it (4.9%), 21 to 1,000 hold 9.4%, and all after rank 1,000 hold 0.36%. So the near stars swell, and not the dust | `more.json`, `first.share` |
| Ten throws, one burns: "Unfortunately" | ten throws of the first word with no fence. Seed 12, the first seed in which one of ten is outside and has a rank under 100 | `more.json`, `tens` |
| "After a dozen, six answers in ten have picked one up" | 3,822 of 6,000 answers of twelve throws (63.7%), at temperature 0.8 with no fence, met at least one token from outside the fence of its step (seed 2027). The critic measured 63.0% of another 6,000. The ten dice on the screen are ten of these answers in a row, from the first: a die burns from the throw that met such a token, and its word is the first one that it met. The words under them are the seventh answer, as it was thrown | `more.json`, `leak` |
| "Twenty words are left", 90% | top p 0.9 after temperature 0.8 keeps 20 tokens: No 38.6%, Yes 30.8%, If 5.8%, ... | `fenced` |
| The two answers, "Every other throw was the same" | the first number is 0.3858 on the left and 0.3856 on the right. The edge between No and Yes is at 0.38570. The 15 numbers after it are the same for both, and each one gives the two words on the screen: `data/more.py` throws them again one by one with no cache, and `scenes/turn.ts` stops when a number is not in the part of its word. The pair is row 7 of batch 2 of 3,072 pairs that the critic made (seed 1), chosen for its words. It is cut at the last full stop: the same numbers go on with " In most cases, it" and " You must stay true to your" | `more.json`, `pair` |
| 308 Yes, 386 No | the first token of 1,000 samples, seed 2026. The odds say 308.4 and 385.6. The wall has 1,000 windows with these counts: the two answers of the turn are in the place of one Yes and one No of the thousand. Eight places of the wall are dark | `thousand` |
| The last five throws | No, Yes, No, If, Yes: the first five draws of seed 8 from the twenty words. The seed was chosen from 60 so that the five are not all the same | `scenes/again.ts` |

The order of the two knobs (temperature first, then top p) is the order of Hugging Face Transformers, which the lesson article checked on 2026-10-10.

## Read

- GPT-2 has 124M parameters, a vocabulary of 50,257, and the MIT license. <https://huggingface.co/openai-community/gpt2>: "This is the smallest version of GPT-2, with 124M parameters." and "a vocabulary size of 50,257."
- Always the likeliest text is dull and repeats. Holtzman and others, 2019, <https://arxiv.org/abs/1904.09751>: "using likelihood as a decoding objective leads to text that is bland and strangely repetitive." The same paper is the source of the fence (nucleus sampling, top p).
- People ask about money and medicine. Intuit Credit Karma, 2025-09-02, <https://www.creditkarma.com/about/commentary/the-rise-of-fin-ai-why-americans-are-trusting-generative-ai-with-their-wallets>: "66% of Americans surveyed who have used GenAI before say they have used it to seek financial advice" and "finance ranks as the second most common use case for GenAI (41%), just behind health and wellness (44%)."
- People ask about marriage. Marriage.com, survey of 1,000 married U.S. adults, page updated in July 2026, <https://www.marriage.com/advice/research/ai-relationship-confessions/>: "In our survey, 44% of married Americans have used an AI tool for relationship advice". The same page says "Nearly one-third" in another place, so the film gives no number.
- A die of any odds can be designed, and a body that falls with a random turn and almost no momentum comes to rest as its shape says. Baktash, Sharp, Zhou, Crane, Jacobson, "Putting Rigid Bodies to Rest", ACM TOG 2025, <https://research.adobe.com/publication/putting-rigid-bodies-to-rest>: "assuming a random initial orientation and negligible momentum", "dice with target, nonuniform probabilities".
- The points on the ball: Keinert, Innmann, Sänger, Stamminger, "Spherical Fibonacci Mapping", ACM TOG 2015. The code in `lib/cast.ts` is written after the form that Inigo Quilez published. The paper was not read for this film.

## The shape of the die

Seen from the middle of the die, each flat takes up as much of the view as its word is likely. `data/shape.ts` grinds the flats until the solid angles fit, and `lib/die.ts` checks all of them each time that the film is built (48 flats at temperature 1, 20 flats with the fence; the largest error is under 0.1%). If such a die is dropped with no spin on a floor with no bounce, the flat that is straight under its middle is the one that it lies on, so its odds are the solid angles. The dice of the film bounce. With bounces, large flats win more often: 400 throws of the body of `data/throws.ts` gave No 62% and Yes 36%. So the word of each throw is drawn first, from the odds of the model, and the start of the throw is searched until the body ends on that word. Nothing else of the motion is set by hand.
