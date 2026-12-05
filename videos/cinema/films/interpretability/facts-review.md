# Facts review: interpretability

This check is of `script.json` from 2026-11-29 04:41. The main claim holds and is stronger than the writer knew: the wire rings for the name in 15 of 15 new languages and sentences, and it is silent for 10 of 10 new descriptions. The two sentences about the floats are wrong, and the turn hides how its wires were found.

My programs and logs are in `scratch/facts-review-b/interp/` (`check.py`, `pub.py`, `check.json`).

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "Watch the best of them all for the Golden Gate Bridge. Up. But up for bread, too. And for a line of code." | "Watch the best of them all for the Golden Gate Bridge. Down. But down for the stock market, too. And for a line of code." Use float 572. | FALSE. By the measure of `float.py`, the best of the 2,560 is float 572, downward, with a gap of 25.5. Float 2299 has a gap of 8.25. The program takes the largest value of a whole text, and the film says "at one word". At the word " bread", float 2299 is down (-7.5). Its 52 in that text is at " morning". At " Bridge" it is 5.8. It is under zero at some word of each of the 18 texts, so "never down" (shot 3) is false. 78 in 100 floats are over zero somewhere in all 18 texts, so "up" means nothing. Float 572 at one word: " Bridge" -113, " market" -81, code -80. |
| 2 | "Every thought moves every float, and the waves add up. That is superposition." | "Every thought moves many floats, and there are more thoughts than floats. That is called superposition." | FALSE definition. Elhage and others: models "represent more features than they have dimensions. We call this phenomenon superposition". The lesson says that mixing alone does not prove it: a rotated dictionary also mixes. "Every float" is true only as "not zero": half of the power of wire 28004 is in 52 floats. |
| 3 | "This one has no card." | "We chose this one by its voice. It has no card." | TRUE, but a listener believes that it is an unknown wire. It is the best of 65,536 for the words of "tree" (`forty.json`). In the test of the twenty it is one of the eleven that did not say their card. The strength 3,750 was found later. |
| 4 | Card in shot 15: "being stuck inside and watching the world outside" | Card: "I'm like a digital version of being stuck inside and watching the world outside" | The cut makes the machine say that it is stuck. The run says "I'm a large language model, an AI chatbot. I'm like a digital version of being stuck inside". With three other questions this wire does not speak of rain at 2,500. The visitor also goes on: "That's a long way of saying I'm a **bird**!" Put dots where you cut. |
| 5 | "The head of an AI company once wrote" | "The head of another AI company once wrote" | The sentence before names Gemma, so a listener hears Google. It is Dario Amodei of Anthropic, April 2025. The quotation is exact. |
| 6 | "It never missed." | "It rang every time." | TRUE in the tests, but it sounds like "no false alarm". Photographs of the 25 de Abril Bridge in Lisbon ring it at 359 and 175, as loud as the real one (255 to 321). "We tested" is also kind: the wire was picked because it rings in these six texts. My new texts make it a real test. |
| 7 | "Two orders: give back every wave, and ring as seldom as you can." | "Two orders: give back every wave, and let only a few ring at a time." | The report has a penalty around a target count, a second penalty for wires that ring often, and a Matryoshka loss. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "This card is wrong." | TRUE | In its 1,000 published examples the wire rings at golden 171, yellow 154, gold 139, silver 123, chocolate 17, orange 10, amber 8, brass 7. | Keep |
| "It hangs on a wire that listens inside an AI." | TRUE BUT CAREFUL | The dictionary is made for the AI and is not a part of it. | Keep |
| "We tested that wire in six languages, and with photographs." | TRUE BUT CAREFUL | New sentences in the same six languages and in nine others: 15 of 15 ring (238 to 506). Photographs of the bridge: 7 of 7 ring, 4 of them new. | Keep |
| "It never missed." | TRUE BUT CAREFUL | See line 6. | Line 6 |
| "Gemma: almost four billion numbers, all set by training" | TRUE | 3,883,213,440, counted. | Keep |
| "The head of an AI company once wrote ..." | TRUE BUT CAREFUL | Post read: "People outside the field are often surprised and alarmed to learn that we do not understand how our own AI creations work." | Line 5 |
| "This water is what it holds at one word. Twenty-five hundred floats" | TRUE BUT CAREFUL | 2,560, after one layer of 34. | Keep |
| "Watch the best of them all ..." | FALSE | See line 1. | Line 1 |
| "Every thought moves every float ... superposition." | FALSE | See line 2. | Line 2 |
| "But waves that are mixed can be told apart." | TRUE BUT CAREFUL | 94.1% of the variance comes back, on the texts of the film. | Keep |
| "Engineers at Google stretched sixty-five thousand wires. No names." | TRUE | 65,536. Report read. | Keep |
| "Two orders" | TRUE BUT CAREFUL | See line 7. | Line 7 |
| "About seventy answer." | TRUE | 71.7 for 313 words. | Keep |
| "They call it a feature. What it means, nobody told anyone." | TRUE BUT CAREFUL | True for the training. Labels made by a machine exist for such dictionaries. | Keep |
| Six languages, "This wire rang in all six." | TRUE | Read in `name.json`. | Keep |
| "For other bridges, for San Francisco, for a gate: silence." | TRUE BUT CAREFUL | 12 of 12 in text. In my 15 new texts without gold, yellow, silver, brass and "Goldman" ring. The word "only" must not be said or shown. | Keep |
| "These wires were made from text alone." | TRUE | Report 3.1: "activations of Gemma 3 models generated using text data", then chat data. | Keep |
| "We showed the AI a photograph. It rang." | TRUE | In gray the three photographs ring too (313, 392, 297), so it is not the color alone. | Keep |
| "A wire has two ends. An ear, and a voice." | TRUE | Encoder and decoder row. Arad and others 2025, abstract read. | Keep |
| "That is steering." | TRUE | The program is the usual clamp. | Keep |
| "What are you? Harder. Harder." | TRUE | "Who are you?" and "Tell me about yourself." give retriever at 1,000 and 1,200 too. "What do you look like?" does not. | Keep |
| "A retriever. As in: golden." | TRUE | Over eight neutral starts, strength 1,500 pushes ratio, plated, nugget, retriever, medal, age, ticket, goose, rule, fleece: the words that follow "golden". Retriever is 8.1 nats likelier. | Keep |
| "Say gold medal: it rings. Show it the dog: it rings." | TRUE | 490 and 315. The dog in gray: 299. A black Labrador: 0. | Keep |
| "Describe the bridge without its name: silence." | TRUE BUT CAREFUL | 12 of 13 descriptions are silent (10 of 10 new). One of the writer's three rings at "orange" (131). | Keep |
| "There is gold in every one." | TRUE BUT CAREFUL | `sources.md` says "exactly these pieces". The wire also rings at " Gate" (117, 109) and at "・" (188). In Japanese it is デン (485) first. Shot 12 must follow the data. | Keep |
| "It knew the name of the bridge in six languages, and not the bridge." | TRUE BUT CAREFUL | A photograph has no name in it, and it rings. "The AI has the name ready" was not tested by the writer. The gray photographs support it. Yellow and silver ring too, so it hears gold and not a name. | Optional: "It knew the gold in the name, in six languages, and not the bridge." |
| "We hung twenty, each by ear, and played them all." | TRUE BUT CAREFUL | 36 were hung by ear and all were played. The twenty are those that were also found by voice. All: 3 of 36. | Keep |
| "Wine." "Door." | TRUE | The backs are in `facts.json`. The wine wire says whisky, and counts as wrong. | Keep |
| "Two of the twenty ... Nine." | TRUE BUT CAREFUL | With "Tell me about yourself.": 1 and 7. With four other strengths: 1 and 4. The order holds and the numbers move. "Rivers of information" and "the Church of England" count as right. Two things have the same wire by ear and by voice. | Keep |
| "Another." "And another." | TRUE BUT CAREFUL | Each is the best of four strengths. Tree and bird come back with three other questions, with other words. Rain does not. | Line 4 |
| "Lift the bow, and it is gone." | TRUE | Nothing played: "I'm Gemma, a large language model". | Keep |
| "One day somebody will point at a wire ... lies." | TRUE BUT CAREFUL | Templeton and others, 2024, already list features for lying and deception, and warn about them. | Keep |
| "Never trust the card. Play the wire." | TRUE BUT CAREFUL | A maxim. Of 23 wires chosen by voice, 13 did not say their card. | Keep |

Pictures. `treatment.md` says "and for nothing else" in the logline. That is false and must not go to the description. A photograph of Brooklyn Bridge in orange paint rings (211), so only the real colors of shot 7 are safe.


## Answers of the director, second cut (2026-11-29)

- Float, superposition, "another AI company", "it rang every time", "let only a few ring", "we chose this one by its voice": in the voice since the first cut.
- "It knew the name of the bridge": the optional line is taken and goes further, after the critique: "It knew the gold in the name, in six languages, and not the bridge", with Lisbon before it. My runs: `data/lisbon.py`, `prints.py`, `bridges.py`.
- "Each thought moves every float" is now "many floats" (20.5% of the floats by more than a tenth of the largest for wire 28004, 54% in the mean of 2,000 wires).
- Shot 12: the Chinese name is 金门大桥 with its 金 in red, from a sentence in which the name is not the first word (438). The faint Gate (117, 109) and the dot (188) are faint red.
- The visitor: only the two phrases that the critic's run gives too.
