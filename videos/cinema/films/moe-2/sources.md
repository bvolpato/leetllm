# Model and measurements

[IBM Granite 3.1 1B A400M Base](https://huggingface.co/ibm-granite/granite-3.1-1b-a400m-base) has 24 layers. Each router selects eight of 32 equal-sized experts. The [Granite MoE implementation](https://github.com/huggingface/transformers/blob/main/src/transformers/models/granitemoe/modeling_granitemoe.py) applies softmax to the selected scores and sums the weighted output lists.

The original LeetLLM film *Every Pipe Is Paid For* supplied the organ concept, the Gloock font and the measurements. Its archived CPU experiment in moe/data/presses.py records the expert IDs and first-layer scores for “ bank” and “ the” in “The stream ended at the bank”. This film reads the original [measurements](../moe/data/presses.json). It preserves the zero-based expert IDs and numbers the layers from one. It compares two positions in one sentence. The comparison does not isolate the effect of word meaning from context.

The film recomputes the shares from the eight largest recorded scores, which were rounded to four decimal places. It displays percentages rounded to one decimal place. The practice calculation uses that rounded percentage. The first output value of 10 and the other experts' combined contribution of 3 are illustrative.

The original moe/data/facts.json and tear.json give 1,334,625,280 total parameters and 905,969,664 skipped expert parameters. The eight active experts per layer account for 301,989,888 parameters across the model. Counting all 126,665,728 non-expert parameters as shared gives an active count of 428,655,616. This convention counts whole parameter arrays. It does not measure arithmetic operations, elapsed time, bytes fetched or peak memory. The memory illustration assumes the full model is resident.

# Credits

The background in `hall.webp` is a lossless copy of the original film’s `gate1-3-forest.png`. The foreground animation is new. Gloock is distributed under the [SIL Open Font License](../moe/assets/fonts/OFL-gloock.txt). The LeetLLM studio kit supplies the interface font and end card. Vizmatic synthesizes the score and effects. Kokoro provides the voice.

The short pipes beside the generic expert illustrate a transformation. Their lengths are schematic. The practice pipe uses a common scale for 10, 1.95 and 3. In the funnel, tube width shows the score-derived share. It does not show the value of the output. The memory view groups parameters by use. Each gold or silver column represents one thirty-second of the expert parameters across the model, without assigning a common expert ID across layers.
