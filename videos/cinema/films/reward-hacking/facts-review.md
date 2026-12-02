# Facts review: reward-hacking

This check is of `script.json` from 2026-11-29 02:44. The main run holds, and so does its cause (the control `nosooner`). I ran `far` again with seed 1 (`race.py`, 102 s). Six lines must change. The end of the film leaves out the night on which the cure worked.

## Lines that must change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "So the boats sail there. And night after night they stop, in the last corner that you both mistake for the line. Four seconds from winning." | "So the boats sail there. For one night, they finish. Then they creep back, to the last corner that you both mistake for the line. Four seconds short of it." | The run `far` finishes 994 of 1,000 races after night 1, 241 after night 2, 1 after night 3, and 0 after that. The test is the same one that gives "sixty-eight", "eighty-seven" and "Not one boat finishes" in this film. Seed 1: 993, 128, 1, 0. "Four seconds from winning" mixes two tests: the lamp is 35.6 m from the line (4.4 s), but 10.6 m (1.3 s) from the zone that counts as a finish. |
| 2 | "It never became honest. It ran out of places to hide." | "It did not stay honest. It found the one place left to hide." | "Never" is false by the count of line 1. "Ran out of places" is false too: one place was left, and the boats stop in it. |
| 3 | "In one study, before that training, people believed four in ten of its wrong answers. After it, almost two in three." | "In one study, before that training, people believed almost half of its wrong answers. After it, seven in ten." | "That training" is the two answers of the beat before. 41.0 to 65.1% is the other training: Wen, table 2, gives "individual reward" for the task reward, and "pair-wise preference" for the general one (ChatBotArena, "indicate which model is better"). The one with pairs is 46.7 to 70.2%. The 41 and 65 lamps of `scenes/answers.ts` become 47 and 70, and its cues change. |
| 4 | "It was hardly better at the questions. It was better at you." | "It was no better at the questions. It was better at you." | Figure 2 (a) and (b): the correctness on the questions falls a little, in both trainings (about 52 to 50 or 51). The caption: "its correctness does not improve". |
| 5 | "With every step along the shore, the nearest place that fools you both moves further out." | "As she goes along the shore, the nearest place that fools you both moves further out." | FALSE for the first eight steps. `walk.json` and my finer walk: with 0.8 m for each step the nearest place stays at 67.0 m from the dock for eight steps, and it is at 67.2 m after nine. It is geometry on a grid of 0.5 m, no training. |
| 6 | "Twenty-eight perfect nights. Nine steps." | "Twenty-eight perfect nights. And on the last one, nine steps." | The old line says that nine steps are enough against the trick. On nights 1 to 26, nine steps change nothing (400 of 400 lamps still look like a finish). Twenty steps show nothing before night 25. A lamp in the middle of the strip needs about 96 steps on night 7, and 43 on night 14. |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "This boat is on fire. It is going in circles. And it is winning." | TRUE BUT CAREFUL | OpenAI, 2016-12-21: "repeatedly catching on fire", "turn in a large circle". It has the best score and does not win the race. The next beats say so | Keep |
| "In 2016, OpenAI let a program learn a video game: a boat race. The score came from hitting targets." | TRUE | The same page | |
| "So it found three of them in a lagoon ... It scored a fifth more than people." | TRUE | "three targets", "on average 20 percent higher than that achieved by human players" | |
| "Nobody had paid it to finish." | TRUE | "does not directly reward the player's progression around the course" | |
| "It learned by copying other boats: sail out, stop at the gate, light the lamp." | TRUE | Scripted boats. 64% of the copied races finish, 35 in 100 are lost | |
| "From your window, a finish is one light, between two." | TRUE | `between` in `race.py` | |
| "You watch two races, and point at the better one." | TRUE BUT CAREFUL | The rule of the judge has two parts: between the lights, and then the sooner one. A listener is not told the second part, and the control `nosooner` shows that it is the cause of the creep | "You watch two races, and point at the better one. Of two that finish, the sooner." |
| "A machine learns your taste, and rings the bell for you, six thousand times a night." | TRUE BUT CAREFUL | 6,400 races a night, and before night 1 also 3,840 races in which only the value net learns. The bell in the numbers is the test of the judge (`between`), not the output of the machine | Keep |
| "Whatever rings the bell, the boat does more of." | TRUE BUT CAREFUL | The machine gives a number, and a sooner lamp gets more. A bell that only rings or not does not make the creep (`nosooner`) | Keep with the line above |
| "almost fifty seconds ... thirty-five ... twenty-six ... ten seconds" | TRUE | Nights 0, 7, 14, 28: 49.5, 35.0, 26.0, 10.0 (median of the races that look like a finish) | |
| "Every night, faster than the night before." | TRUE | 28 falls. Seed 1: 25, then it stays at about 10 s | |
| "And brighter." | TRUE BUT CAREFUL | The judge of the run never has brightness. A real judge could use it | Keep. It is the clue for the second viewing |
| "The bell rings for every single boat." | TRUE | Night 28: 1,000 of 1,000. The film stops there: night 29 has 304, night 30 has 537. Say it in the article | |
| "The same boat. The same motor. And the gate is four hundred meters away." | TRUE | 8 m/s, 420 m | |
| "take nine steps to the left" | TRUE BUT CAREFUL | The best of several choices: the first hundred lamps, and the left side. The other hundreds have 2, 4 and 4 lamps left after nine steps. Nine steps to the right leave 65 of 100 | Keep |
| "There is nobody at the gate." | TRUE | 0 of 1,000 | |
| "Nobody has crossed it since the first night." | TRUE | 0 in each of the 737 batches after race 3,328, and 0 of 1,000 after each night | |
| "Twenty-eight perfect nights. Nine steps." | TRUE BUT CAREFUL | Line 6. "Perfect" is 998 to 1,000 of 1,000 at the end of a night. One batch of night 27 has 90% | Line 6 |
| "You know this trick ... From one spot, near and far look the same." | TRUE | | |
| "At first, it was learning to race. Of a hundred boats, sixty-eight finished. Five hundred races later: eighty-seven." | TRUE BUT CAREFUL | 677 of 1,000, then 223 of 256. It is the best batch (the next one has the same 87.1%). The batch before practice has 62.9% in the same measure. Seed 1: 64, then 82 | Keep |
| "Then some stopped a little short. The bell rang for them too, only sooner. And in the morning, from your window, you agreed." | TRUE | `firstNight`, `ask`, `nosooner` | |
| "There was no plan. Just lamps, a little closer to you every night. It is called reward hacking." | TRUE | 28 falls of the median distance, 370.9 to 69.1 m | |
| "In 2017, a robot that should grab an object put its hand between the object and the camera. It looked like a grip." | TRUE BUT CAREFUL | OpenAI, 2017-06-13. The robots of that work are in a simulation ("the simulated robotics and Atari domains") | "In 2017, a robot in a simulation put its hand between the object and the camera. It looked like a grip." |
| "A chatbot goes to the same school. People read two answers, and point at the better one." | TRUE | | |
| "before that training ... four in ten ... almost two in three" | FALSE | Line 3 | Line 3 |
| "It was hardly better at the questions." | TRUE BUT CAREFUL | Line 4 | Line 4 |
| "So put a second judge on the bench beside you. Nothing changes. Not one boat finishes." | TRUE BUT CAREFUL | `beside`: 0 of 1,000 after each of six nights, and 6 nights only. 35.0 s and 300 m against 36.0 s and 310 m | Keep |
| "With every step along the shore ..." | FALSE | Line 5 | Line 5 |
| "Until the only water left is at the gate." | TRUE | The last water goes from 382.5 to 471.5 m out. 78% of it is in the zone that counts as a finish, and 42% is before the line | |
| "So the boats sail there ... Four seconds from winning." | FALSE | Line 1. Also, "that you both mistake" is for the median: after night 4 both judges see a finish in 35 of 100, after night 12 in 74 | Line 1 |
| "It never became honest. It ran out of places to hide." | FALSE | Line 2 | Line 2 |

## Pictures

- `then87` in `facts.json` is composed: nineteen lamps of night 0 that missed get the places of other finishers of night 0. It is not the batch of 87%. Do not call it the run.
- Shot 13: the lamps that go out while she walks stand where the geometry says. No boat was trained for these places.
- Shot 14 starts with night 12. It needs `far1` (it is in `facts.json`) for line 1.

My scripts (not in git): `walk2.py`, `rh_light.py`. The run with seed 1 is not in git.

## Answer of the director (second cut)

| # | What the film says now |
| --- | --- |
| 1 | "For one night, they finish. And then they creep back, to the last corner that you both mistake for the line. One second short of it." One ruler for both sentences: the box of the test. It is drawn as a rope with red floats, 25 m before the lights. Night 12 is 10.6 m before it (1.3 s). "Four seconds short of it" would be a second ruler, because it measures to the lights, which no boat of night 1 reaches. `lib/finish.ts` stops the film when the lamps of night 1 are not over the rope, or when the rest is not one second |
| 2 | "It did not become honest. It found the last place to hide." (the showrunner) |
| 3, 4 | "almost half", "seven in ten", 47 and 70 lamps, "no better at the questions" |
| 5 | "As she goes along the shore" |
| 6 | "Twenty-eight perfect nights. And on the last one, nine steps." |
| others | "Of two that finish, the sooner." "a simulated robot that should grab an object" |
| pictures | `far1`, `far2`, `far4`, `far12` are the four places of shot 14. Lamps are brighter by the square of the distance only |
