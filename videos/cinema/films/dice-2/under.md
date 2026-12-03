# Text under the film

Qwen3-0.6B, thinking off, temperature 1, 400 chats, two shown. In 318, at least one of the first 24 tokens came from the part that top-p 0.9 cuts.

The loop is greedy decoding and plain text. "Are you alive?" in a chat does not loop. With chance, 0 of 16 runs looped (0.7: 4 of 8).

Our program puts the bars in a line, the longest first. Other programs draw in another way, with the same chances.

We chose the direction of the test. The first chat with 16.07 first says: I'm not your child, I'm just a helpful AI assistant here. I'm alive and I'm here to assist with any questions you have!

A second program gives the same texts (loop: 36 tokens). In batches some differ, probably because tiny rounding changes the rare picks.

"Can a dog eat grapes?": the same model says no. Never feed grapes to dogs.
