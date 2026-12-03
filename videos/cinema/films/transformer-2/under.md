The tower is GPT-2 small (OpenAI, 2019). We choose the most likely next token at each step. Other ways of generating text can sample from the probabilities.

We read each floor by applying GPT-2’s final normalization and output comparison early. The 99.5% for Hood belongs to that reading at layer six. Another way of reading the middle layers puts Williams first at layer seven.

In GPT-2, a token can attend to itself and earlier tokens. Each beam shows the average share across twelve attention heads. The 0.55 is the total attention update to one number in Robin’s vector. It includes all five positions and a learned constant.

In test one we set the share for one link to zero in every head after GPT-2 computes the shares. We do not redistribute that share. Later layers can assign different shares because Robin’s vector has changed.

For each rule, GPT-2 compares the normalized vector with a learned pattern and adds a learned constant. We light a lamp when this score is positive. A function called GELU turns the score into a multiplier for the rule’s list of changes. Higher positive scores give larger multipliers. Negative scores can contribute too. The network sums the changes and adds a shared constant.

In test two we force the whole feed-forward output for Robin to zero, including the shared constant. The token “we” leads with only 4.63%. If we keep that constant, a comma leads. We ran these tests on GPT-2 only.
