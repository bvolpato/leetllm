# Behind the lights

Each panel shows a list of numbers called a vector. Our model is GPT-2 small. Each of the five words in this example is one token. Robin starts with 768 numbers that depend on the token and its place. That list is identical in both sentences.

Attention adds a mix of information from the tokens so far. The gold beam highlights one source. Once attention has updated Robin’s numbers, the feed-forward network can use the clue by looking at Robin’s panel alone.

Each dimmer stands for one unit in that network. Training sets which pattern the unit responds to and which changes it makes. We chose a unit that responds much more strongly with “comedian” than with “outlaw.”

For the first enlarged light, this unit alone changes −0.08 to about +0.11. For the second, it changes −0.11 to about −0.30. The whole network combines many such changes and a learned constant. The example shows how one unit contributes. It cannot tell us which unit makes Williams win.

For our previews, we apply the model’s final rescaling and scoring steps at earlier floors. Only after layer twelve do we choose the highest-scoring token and add it to the text. A model can also sample from the possible next tokens.
