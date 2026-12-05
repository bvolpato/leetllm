# The six questions, and what in the film answers each

Questions 1 to 5 are those of the teacher. Question 6 (one document, 100 people) is replaced by one on order. The files of the panel are not in git. The film has other words and other numbers.

**1. 99 tokens are stored, token 100 is processed. For how many tokens are key and value computed, with the cache and with nothing stored?** With the cache: 1. Without: 100.
- keep 1: "If the model keeps nothing, it makes them again: for six tokens, then seven, eight, nine."
- keep 2: "Thirty keys and thirty values, for four words." keep 4: "for six tokens, then one, one, and one." keep 5: "One ring falls in for each new token: one key and one value."
- Picture: 6 + 7 + 8 + 9 = 30 against 6 + 1 + 1 + 1 = 9.

**2. "The cat sat" is stored. "down" is added. Do the stored key and value of "cat" change?** No: they come from "cat" itself and what comes before, never from what comes later.
- again 0: "A key and a value come from the token and all before it. Never from later ones."
- again 1: "We change the last token. Not one number stored before it changes."

**3. A token takes a third of a megabyte; a chat of 9,000 tokens; why does that limit a service with many users?** About 3 GB; each user needs an own cache, the memory of the chip is limited.
- cost 1: "This model, larger than the tiny one, keeps about 57,000 numbers for one token. The KV cache of our chat needs 315 megabytes." cost 2: "Each user with a different text needs its own KV cache. At most 250 such texts fit on an 80 gigabyte chip."

**4. "The KV cache is how the AI learns from me and knows me next week."** Wrong: working memory, not learning; the model does not change.
- cost 3: "The KV cache is not learning. It is emptied later, and the model stays as it was." (How long: `under.md`, OpenAI for developers at most 24 hours. The voice names no vendor.)

**5. What do K and V hold, and what is each used for?** K: two lists of numbers for each token; the key is the label by which later tokens find it, the value is what is taken.
- look 2, 3: "two lists of numbers: its key and its value." "Think of the key as a label. The value is what the model takes."
- look 5, 6: the query goes to each key; "The light that comes back is almost only the value of rabbit." keep 13: "So the value is what the model takes."

**6 (replaced). A model has stored a long text. Once its last token changes, once its first token changes. What can be kept in each case, and why?** Last: everything before it, only the changed token is made again. First: nothing from there on. A key and a value come from the token and all before it.
- again 1, 2, 3: the two tests, and "The rule: same beginning, keep. From the first change on, make again."
- again 4, 7: "all keys and values are there. Only the last token asks again, with its query"; "All the other 2,740 must be made again".

## The didactic spine (FORMAT.md, "The didactic voice")

| Rule | Where |
| --- | --- |
| problem first, then the road map in three plain questions | hook 1 to 5 |
| the question, what we start with, what is done, the result, what it means | look 1 (start), 2 to 7 (done), 8 (result); keep 0, 1 to 6, 7; again 0, 1 to 7, 8; the questions themselves are asked once, in hook 5, and stay lit in the strip |
| carry over, said and shown | again 0 ("We start with the KV cache", picture at the border), again 8 (the rule), cost 4 (the riddle) |
| each thing that moves is named | `storyboard.md`: "NAMED BY" in each beat that moves |
| one comparison (the key as a label, the query as a question); the value is said plainly: what the model takes | look 3, 4, keep 13 |
| a test slowly: its reason, what we change (one thing), your guess, what happens, what it means | keep 7 to 13 |
| numbers: at most five a minute outside of the worked example | density.py: 7 digits in 5:45 (96, 2,743, 2,740, 12, 315, 250, 80) |

## What changed against the teacher's goals

Dropped: block (paging) and prefill. No quiz question needs them, and both are for other films. Added: query, because a key has no purpose without it. Cut to `under.md`: the price (ten times), the time stamp, how long OpenAI keeps the cache, the key of saw.
