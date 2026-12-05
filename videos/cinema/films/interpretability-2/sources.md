# Experiment and credits

Bruno Volpato, LeetLLM, *This Card Is Wrong*, archived film `interpretability`. This adaptation uses the original run. The archive does not specify a separate public data license for these first-party measurements. The dictionary and photograph have the licenses below.

- Google DeepMind, [Gemma 3 4B IT](https://huggingface.co/google/gemma-3-4b-it), in the [Unsloth copy at bf46152c](https://huggingface.co/unsloth/gemma-3-4b-it/tree/bf46152c47f5dd20b896357cb51abc4c03b8ee8c), [Gemma Terms of Use](https://ai.google.dev/gemma/terms).
- Google DeepMind, [Gemma Scope 2 for Gemma 3 4B IT at 3e94b68b](https://huggingface.co/google/gemma-scope-2-4b-it/tree/3e94b68be95290aada5b7525cf431d3040f81bb1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We show selected readings from latent 28004 of `resid_post/layer_17_width_65k_l0_medium`. See the [technical report](https://storage.googleapis.com/deepmind-media/DeepMind.com/Blog/gemma-scope-2-helping-the-ai-safety-community-deepen-understanding-of-complex-language-model-behavior/Gemma_Scope_2_Technical_Paper.pdf) for the training objective.
- Dirk Vorderstraße, [Golden Retriever Carlos](https://commons.wikimedia.org/wiki/File:Golden_Retriever_Carlos_(10581910556).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). The original film removed the background. This film resizes the cutout. The dog, bridge and medal illustrate the words. Gemma received only text in these trials.

## Readings

The original `data/water.json` supplies the rounded state at “ Golden” after layer 17, counting from zero. The plotted heights use a signed, compressive scale. The diagrams labeled “Illustration” use invented patterns to explain the operation. The amplitudes in those diagrams are arbitrary.

The original `data/name.json` and `data/facts.json` give the highest strength in each text, in the dictionary’s own units. The sentences below appear in full here and in excerpts on screen.

| Input | Strength |
| --- | ---: |
| We drove across the Golden Gate Bridge in the fog this morning. | 532 |
| It is a red suspension bridge in San Francisco, opened in 1937, often hidden by fog. | 0 |
| She won a gold medal at the Olympics. | 490 |

## Edit

The original `data/play.py`, `data/wires.py` and `data/play.json` give the prompt, the edit and the outputs. Both runs used greedy decoding. After layer 17, at each position except the first, the edit added `(1000 − current strength) × decoder vector` to the current state. This preserves the remainder after subtracting the usual contribution. It does not guarantee that a fresh reading will be 1,000 or that other feature readings stay unchanged.

The original experiment tried several settings. We show 1,000 because the outcome is easy to recognize. We quote only the beginnings of the answers. The result is specific to this prompt, setting and run. The film does not establish how the unedited model uses the feature or what causes the repetition.

The close-up separates one positive entry into the feature’s contribution and the remainder. It then zooms out to several entries, including negative ones. Both components point in the same direction in each of these invented examples. Real components may have opposite signs. The old and new gold heights illustrate replacement. Their ratio is arbitrary. In particular, 532 was a reading for “Golden,” not the starting strength on “What are you?”
