# Facts review: kv-cache

Script read: 2026-11-29 (`script.json` of 04:38). I read the programs and `facts.json`, opened the sources (the vLLM paper as PDF), and ran Qwen3-0.6B again with my own programs. The turn holds better than the writer thinks.

## Must change

| Line | Problem | New line |
| --- | --- | --- |
| end.2 "It did not keep what you said. It kept what it heard." | FALSE as a rule. A service keeps the text. It needs it when a bell is dropped (vLLM docs: "Preempted requests are recomputed when sufficient KV cache space becomes available again.") and in the next turn. What the run shows: the answer came from the bell, and not from the text. | "It does not answer what you said. It answers what it heard." The text on the screen ("It kept what it heard") can stay. |
| ring.2 "It asks once, out loud, and every bell hears the question." | FALSE. There are 448 questions (28 layers, 16 heads), and the row in the picture is the one of 448 that looks most at the name (layer 23, head 8, 66%). Only 8 of 448 put more than a third there. | "It asks, out loud, and every bell hears the question." Or "One of its questions". |
| racks.1 "In 2023, researchers measured the systems of the day. The worst stood four fifths empty." | The authors had no such system: "Since Orca is not publicly available for use, we implement our own version of Orca." The 20.4% is Orca (Max), one of three versions that they wrote. | "In 2023, researchers rebuilt a system of the day, in three versions. The worst stood four fifths empty." |
| full.6 "Each guest holds enough hooks for the longest talk they might have." | The window of this model is 32,768, the whole tower, so that would be one guest. The 2,048 are the example of the paper. Requests that are longer are left out of the run. | "Each guest holds enough hooks for the longest talk we allow." |
| racks.3 "This tower held sixteen guests. Now, eighty-nine." | A simulation, sensitive to the 2,048. In it 167 guests are sent away and cast again (against about 2,060 finished answers). | "In our count, this tower held sixteen guests. Now, eighty-nine." |
| hook.1 "You said hello to a machine, and this is what it kept." | "Larger than Macbeth" is true of this model. Others keep less (a DeepSeek V3 with its compressed notes: about 70 kB, by its layer and width numbers, not run). A listener thinks of ChatGPT. | "You said hello to a small machine, and this is what it kept." |

## All claims

| Sentence | Verdict | Evidence |
| --- | --- | --- |
| hook.2 more room than Macbeth | TRUE BUT CAREFUL | 57,344 numbers, 114,688 bytes in bfloat16. Macbeth 100,079 bytes (MIT) to 106,361. In the float32 of the run it is twice as large. Smaller with other models, see above |
| hook.3 "while this bell hangs, never read again" | TRUE | `recast`: 116 places with notes |
| again.1, 2, 3 melts and casts all | TRUE | Said for "when it keeps nothing". Same text, 116 against 6,650, counted by a hook |
| again.4 half a million | TRUE | 500,500 |
| same.1 "the same every time" | TRUE | Within rounding: 0.00013 of 440 |
| same.2 five million, not one moved | TRUE | I ran `frozen.py` again: 5,619,712 numbers, 0 moved. The text must stop at the changed word, and it does |
| same.3 same word, later, another bell. Never hears what comes after | TRUE | "Hello" becomes "Listen": the bell of Anna moves. The other way: 0 of 172,032. The second Hello in the picture is ours, in the mouth of the machine |
| same.4 the past does not change | TRUE | Models that write left to right |
| ring.2 "asks once" | FALSE | See above |
| ring.3 fork, louder | TRUE BUT CAREFUL | That the row is a question for the name is our reading. The swap shows the cause |
| ring.4 Anna | TRUE | 66%, next word Anna 98.5% |
| ring.5 key, value | TRUE | |
| ring.6 its own bell, just one | TRUE | |
| full.1 every number, in stone | TRUE | 596,049,920 |
| full.2 before the end of act two | TRUE | 1,192,099,840 / 114,688 = 10,394.3. Word 10,395 is in act 2 scene 4 (MIT), act 2 scene 3 (both Gutenberg texts) |
| full.3 to 5 tower full, look up, almost empty | TRUE BUT CAREFUL | Run: 16.9% of the hooks. Now is not like this, and the 2023 line comes only later. 2,048 decides it |
| racks.1 sixty years | TRUE | Paper cites Kilburn and others 1962, and 1958 to 1962 by the ETHW page |
| racks.2 small racks, a list | TRUE | Block size 16, non-contiguous |
| racks.4 "your words hang all over it" | TRUE | Run: seven racks, floors 6 to 30, from a shuffled list. Real systems put strangers side by side in the same way |
| turn.3 "just before it answers, this one bell" | TRUE | Place 8, all 28 layers, keys and values. 107 others stay |
| turn.4 "Your screen still says Anna. And ninety-nine others heard you." | TRUE | Reverse run: 99 other bells swapped, 132 of 132 keep the page |
| turn.5, 6 Goodbye Maria, 132 of 132 | TRUE | I ran it again: 132 of 132. Twelve other names (Nina, Oscar, Laura, Simon, Alice, Clara, Felix, Grace, Henry, Rosa, Victor, Daniel): 132 of 132. With the model's own first reply ("Hello, Anna! How can I assist you today?"), which says the name a second time: swap only the first bell, 132 of 132. So the worry "a second bell of the name would win" is wrong, and the note about our own reply in `sources.md` is not needed for the result. One small model |
| end.1 "It read you once." | TRUE BUT CAREFUL | In this run. A new turn without prefix notes reads again |

## Pictures

- The phone shows three of the five messages. "Why do bells ring?" and its answer are left out, and the last one loses "Thank you." The 99 other bells count them. Show a scroll, or say so in the README.
- The line "Hello. Nice to meet you." on the phone is ours. With the model's own reply the result is the same, so it can be used.
- Tower pictures: hooks with a bell, 16.9% and 95.2%, are the run.
