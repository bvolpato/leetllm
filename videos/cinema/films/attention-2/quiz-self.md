# The six questions, and what in the film answers each

The questions are those of the panel (the file of the panel is not in git). Question 4 of the first quiz (the weight is not a chance for the next word) is answered again since script 9: share 4 (2:57) "An attention weight says how much trunk takes, not which word comes next." The new question 4 is on the swap. Its answer: the 90 percent stay, because query and key are the same. What is taken is another list, the value of bright.

**1. Weights 70, 20, 10 and passed-on numbers 10, 0, 5: which number comes out?** Answer: 7.5, multiply and add.
- mix 4 (3:28): "The first number of elephant's value is 2.43; trunk gets 2.41. The other six add almost nothing." (picture: 99 % of 2.43 = 2.41)

**2. Where do the percentages come from?** Answer: the query is compared with each key, each gives a score, and the scores become shares of 100.
- compare 1 to 6 (1:35): query, key, "First number of the query times first number of the key gives an area." "Second times second is below zero: a small area, taken away. Together, the score is 8." Why to multiply finds a match: compare 3, "When both are large, the area is large: a match." A bad match: compare 5, "At the period, nearly all is taken away: a score of 0.1."
- share 1 (2:34): "A rule called softmax turns each score into a share of one hundred percent. Each lamp is one share."

**3. What would go wrong with no attention?** Answer: a word could not use the words around it.
- hook 4 (0:35): this light does not arrive, and the translator writes tree trunk. same 2 (1:17): "This list alone cannot say which trunk. The other tokens must help."

**4. The swap (new).**
- swap 3 and 4 (4:19): "In the elephant sentence, we put in camel's value. Nothing else changes: elephant still gets 99 percent." "Tree trunk." swap 6 (4:43): "Query and key decide how much trunk takes. The value decides what trunk takes."

**5. The difference between a key and a value?**
- compare 1 (1:35): a key is a label in numbers. mix 1 (3:12): a value is "what it hands over." swap 6.

**6. "The river bank", only river becomes savings. What changes, what stays?** Answer: the other word has another key and value, so the weights and the mix change. The rules that were learned and the first numbers of bank stay.
- same 1 (1:09): "Trunk starts with the same list in each sentence." scale 0 (5:09): "All this was one head: numbers that make queries, keys, and values. Learned in training, the same for each sentence." swap 2 (4:08): "Camel gets 97 percent. Its value is another list."

Goal 5: heads, scale 0 and 1 (5:09). Who may be read: `under.md`.

## After each scene: what just happened, from where to where, what do we have, what goes on?

| Scene | What happened, from where to where | What do we have | What goes on |
| --- | --- | --- | --- |
| hook | Light (information) goes from elephant to trunk. We cut one connection: tree trunk | The name attention, three questions | The questions |
| same | The sentence becomes seven tokens, each becomes a list | Seven lists | The lists, into step one |
| compare | Trunk asks (query), each token has a label (key). Two numbers of each make areas of light | Seven scores, elephant 8 | The scores, into step two |
| share | Softmax turns each score into a share | Seven attention weights, elephant 99 percent | The attention weights, into step three |
| mix | The value of each token, by its attention weight, goes to trunk and is added | The mix, a list, in trunk's list | Trunk's list, and from all seven lists the French word |
| swap | Camel's value into the elephant sentence, then elephant's value into the camel sentence | Another word at the same percent | Key: how much. Value: what |
| cut | Nothing comes through the connection, the other six share the 100 percent | Another list | The usual word: tree trunk |
| scale | 49 connections in a head, 96 heads, each cut alone | One of 4,704 | |
