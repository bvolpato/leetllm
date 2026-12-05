# Sources

Each entry has the claim of the film, the link, and the words that I read on 2026-11-28.

| Claim in the film | Source | What it says |
| --- | --- | --- |
| "It is how GPT three came down": Adam, with momentum and a step for each direction, and a schedule near the end | [Language Models are Few-Shot Learners](https://arxiv.org/pdf/2005.14165), appendix B | "To train all versions of GPT-3, we use Adam with β1 = 0.9, β2 = 0.95, and ϵ = 10−8, [...] and we use cosine decay for learning rate down to 10% of its value" |
| "GPT three had one hundred and seventy five billion" directions | The same paper, abstract | "we train GPT-3, an autoregressive language model with 175 billion parameters" |
| "A pit that is closed in two directions is almost never closed in all of them." "The more directions, the rarer the trap." | [Dauphin and others, 2014](https://arxiv.org/pdf/1406.2572), pages 1 and 9 | "are increasingly likely to have saddle points rather than local minima as N increases. Indeed the ratio of the number of saddle points to local minima increases exponentially with the dimensionality N." "local minima with high error are exponentially rare in high dimensions" |
| The same claim, with its limit | [Goodfellow, Bengio and Courville, Deep Learning, section 8.2.3](https://www.deeplearningbook.org/contents/optimization.html) | "Many classes of random functions exhibit the following behavior: in low-dimensional spaces, local minima are common. In higher-dimensional spaces, local minima are rare, and saddle points are more common." |
| "Too long, and you bounce. Too short, and you never arrive." | [Deep Learning, chapter 11](https://www.deeplearningbook.org/contents/guidelines.html) | "When the learning rate is too large, gradient descent can inadvertently increase rather than decrease the training error. When the learning rate is too small, training is not only slower but may become permanently stuck" |
| "Where the ground has been steep, step short. Where it has been gentle, step long." | [Kingma and Ba, Adam](https://arxiv.org/pdf/1412.6980), page 1 | "The method computes individual adaptive learning rates for different parameters from estimates of first and second moments of the gradients" |
| The mountain is the loss on a plane of two directions | [Li and others, Visualizing the Loss Landscape of Neural Nets](https://arxiv.org/pdf/1712.09913), section 3 | "one chooses a center point θ∗ in the graph, and chooses two direction vectors, δ and η. One then plots a function of the form [...] f (α, β) = L(θ∗ + αδ + βη)" |

| "ChatGPT was found at the bottom of a mountain": a figure of speech | [OpenAI, Introducing ChatGPT](https://openai.com/index/chatgpt/), read through WebFetch on 2026-11-28 | "We trained this model using Reinforcement Learning from Human Feedback (RLHF)". "ChatGPT is fine-tuned from a model in the GPT-3.5 series, which finished training in early 2022." |

## What the film measured itself

`data/make.py` makes all of these, and the scenes assert them: 4,321 numbers, 48 sentences, the words "apple", "warm" and "blue", 648 m walked for 99 m, 174 steps and 54 steps, the three leaps, the steps of Adam in the ravine, and the dance with a fixed step.

- The dance: each slope near the bottom is the slope of three random sentences. With a fixed rate the run stays about 2.5 m from its own middle. With the schedule it comes to rest. Over 16 seeds, the schedule ends at a lower loss than the mean of the fixed rate for 13. The film shows seed 14, which was chosen for its picture.
- With the exact slope, a fixed rate also comes to rest. `make.py` asserts it. So the film says that the slope is a guess before it says that you dance.

## Where the film is careful

- "ChatGPT was found at the bottom of a mountain that nobody has ever seen." The mountain is the loss surface of a model. ChatGPT was fine-tuned from a model in the GPT-3.5 series with RLHF, so more than one walk led to it, and "the bottom" is a low place and not the lowest one. No source gives its optimizer, so the film names Adam for GPT-3 only.
- "This mountain is real" is said over the ravine and the ridge, where the land is the loss. The crag of the first scene is scenery: the model at that place says "the".
- The leaps are the first three steps of a run with the rate 12.5. Each lands higher and is longer than the last. The run then falls and jumps again, so the film says "you bounce", and not that you never come back.
- The rate in the ravine is over the limit at which a run settles. A smaller one crosses less.
- "It is the only thing you will ever be told." True for methods of the first order, which are the ones of this film.
- The result on saddle points is a result for random surfaces with tests on networks. The film says "almost never" and "rarer", and not "never".
- The film tells the truth of one small model. It does not rank the methods: each has its own rate here, as in the lesson.
