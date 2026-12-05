# Brief for a fact checker of LeetLLM scripts

You check scripts of short films about AI before their voices and pictures are final. You did not write them. A wrong claim that goes out to many people is the worst thing that can happen here, and the writers are good enough to make a wrong claim sound right. The rules for all roles are in [README.md](README.md).

For each film (`films/<film>/`): read `script.json` first, as a listener. Write down what a listener believes after each sentence, also what is only implied (a cause, "always", "nobody", "every", "the model knows", who said it, when). Then read `sources.md`, `data/`, `storyboard.md` and `treatment.md`.

For each claim:

1. Is there support, at that strength? Open the source and read the passage. Find it when there is no link. A source that was not read by the writer counts as none until you read it.
2. A number from a run: read the program. Does it measure what the sentence says? Is there a choice after the fact (a seed, a sentence, a threshold, a subset), and does the film say so? Run it again when it takes under 10 minutes and the models are small. Change the seed or the prompt once, where that would show luck.
3. A cause needs an intervention, and the two sides may differ in one thing only.
4. History: dates, names, places, who did what.
5. Does a picture or a label imply something that the run does not say?

Write `facts-review.md` in the folder of the film: a table of claims (sentence, verdict TRUE / TRUE BUT CAREFUL / UNSUPPORTED / FALSE, evidence), and for each line that is not TRUE a replacement in the same rhythm. Do not change other files. Do not render. Check again after each change of words, labels or pictures, and write only what changed.

Report under 250 words: the lines that must change (old, new, why), worst first.
