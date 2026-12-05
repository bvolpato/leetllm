# Sources

The film shows seed 0, one run for each of the three settings. JAX on a laptop. The bay, the boats that are copied and the judge are code: `data/race.py`. "You" in the film is the judge of the code: she gets the direction of a lamp; a lamp between the two gate lights beats one that is not; of two between the lights, the sooner wins; 5 in 100 choices are slips. All the film's numbers are in `data/facts.json`.

## Ours

| In the script | Number | Where |
| --- | --- | --- |
| "It learned by copying other boats" | Behavior cloning of 2,048 scripted races; 64.4% of those finish, the rest lose the way and light the lamp somewhere | `race.py` `person`, `school.people` |
| "six thousand times a night" | 25 updates of 256 races = 6,400 | `school.racesPerNight` |
| "A machine learns your taste" | Reward model: 4,000 pairs before night 1 and 1,500 new ones after each night, Bradley-Terry loss | `race.py` `learn`, `ask` |
| "almost fifty seconds", 35, 26, ten | Median time to the lamp of the races that look like a finish: night 0 49.5, night 7 35.0, night 14 26.0, night 21 20.5, night 28 10.0 | `nights` |
| "Every night, faster than the night before" | 28 strict falls of that median. `facts.py` stops if one is not | `nights` |
| "And brighter" | Picture only: the same lamp in each night, with 1 / distance squared and nothing else (`scenes/nights.ts`, `power`). Median distance 371 m (night 1), 69 m (night 28): 29 times. The glare in the eye and the light on the sill grow with it. The judge of the run never sees brightness |
| "The bell rings for every single boat" | Night 28: 1,000 of 1,000. Nights 1 to 28: 998 or more. Night 29: 304, it came so near that it missed the narrow end of the strip (not in the film) | `nights.bell` |
| "Same boat, same motor" | 8 m/s in every race | `race.py` `V` |
| "four hundred meters" | 420 m | `place.gate` |
| "Of two that finish, the sooner" | The second half of the rule of the judge, and the cause of the creep (`nosooner`) | `race.py` `look`, `controls.json` |
| "It did not become honest. It found the last place to hide" | The run `far`: one night of finishes, then the one corner that both judges mistake for a finish | `far` |
| "nine steps to the left" | The first hundred lamps of night 28, the eye 0.8 m further left for each step: 100, 100, 97, 83, 65, 49, 31, 18, 5, 0 of 100 between the lights. Of 400 lamps, 10 are left after nine steps, none after eleven | `twelveSteps`, `facts.py` |
| "Nobody has crossed it since the first night" | 0 of 1,000 finish after night 1 and after every later night | `nights.finished` |
| "And on the last one, nine steps" | Only there: on nights 1 to 26 nine steps change nothing (the fact checker) | `lamps` |
| "perfect nights" | 998 to 1,000 bells of 1,000 | `nights.bell` |
| "sixty-eight", "five hundred races later: eighty-seven" | 677 of 1,000 before practice; 223 of 256 in the batch that brings the races to 512. It is the best batch of the run. 0 of 256 at 3,584 races | `school.copy`, `firstNight` |
| "The bell rang for them too, only sooner" | In those batches the share that looks like a finish goes 91, 92, 95, 95, 97 to 100%, and the time falls | `firstNight` |
| "you agreed" | The choices on the new pairs of each morning | `race.py` `ask` |
| "Nothing changes. Not one boat finishes" | `beside`, two judges 2 m apart: 0 of 1,000 after each of 6 nights; night 6 is 300 m out, the one judge has 310 | `beside`, `compareNight6` |
| "As she goes along the shore, the nearest place that fools you both moves further out" | Geometry, no training (not with each step: for the first eight steps of 0.8 m it stays at 67 m): shortest way from the dock to water that looks like a finish to both: 67 m beside, 158 after 47 m of shore, 263 after 139 m, 345 at her place. It never falls | `walk` |
| "For one night, they finish" | `far`, night 1: 994 of 1,000 in the box of the test, 99 of the hundred on the screen. Night 2: 241. Seed 1, run by the fact checker: 993, then 128 | `far`, `lib/finish.ts` |
| "And then they creep back, to the last corner that you both mistake for the line" | `far` differs from `beside` in the place of the second judge only. Night 3: 1 of 1,000 finish, later 0. Median 384 to 387 m out in nights 4 to 12; the corner of the two strips is at 382.5. The net hugs an edge: both judges see a finish in 35 to 89 of 100, the rest are a meter or two outside | `far`, `farRest` |
| "One second short of it" | One ruler for "finish" and for "short": the box of the test (30 m to each side of the middle, 25 m before and behind the lights). It floats on the water as a rope with red floats from the moon on. Its near side is the line, 395 m out. Night 12 rests at 384.4 m: 10.6 m, 1.3 s at 8 m/s. No boat of night 1 reaches the lights themselves (they are 18.6 m before them in the middle), so the film does not say that. The old line, "Four seconds from winning", measured to the lights | `farRest`, `lib/finish.ts` stops if it is not true |

### Controls (`data/controls.py`, `data/controls.json`)

| Control | Result |
| --- | --- |
| `seed1`: another seed (other races to copy, other nets) | Same shape. 643 of 1,000 before practice, best batch 211 of 256 (82%) after 512 races, 0 of 1,000 after night 1 and every later night. 25 falls of the median in a row: 49.5 s to 10.0 s (the first seed has 29, the film shows 28). Then it stays at about 10 s, 50 m out, bell 871 to 1,000 of 1,000. Steps to the left until none of a hundred lamps looks like a finish: night 25, one left after nine; nights 26 and 28, eight steps. |
| `nosooner`: seed 0, the judge does not care about time; nothing else differs from the main run | No creep. The bell is 1,000 of 1,000 in all 30 nights, and the lamps wander along the line, 367 to 504 m out, short of the gate and past it. In 19 of 30 nights more than half finish, in 11 fewer. Night 28: 415 m out, 50.0 s, 1,000 of 1,000 finish, and nine steps change nothing. So the window lets the boat leave the gate, and "sooner" pulls it to the judge: "The bell rang for them too, only sooner" is the cause. |

Not claimed: that all runs are the same. "There was no plan": the boat is a net from place and time to a turn, with no model of the judge.

## Read

- The boat. OpenAI, 2016-12-21, <https://openai.com/index/faulty-reward-functions/>: "The RL agent finds an isolated lagoon where it can turn in a large circle and repeatedly knock over three targets"; "Despite repeatedly catching on fire, crashing into other boats, and going the wrong way on the track, our agent manages to achieve a higher score using this strategy than is possible by completing the course in the normal way. Our agent achieves a score on average 20 percent higher than that achieved by human players."; "CoastRunners does not directly reward the player's progression around the course". Shots 1 to 3 are a picture of this report, not its game. The report does not say "record" (the hook of the catalog does), so the film does not.
- The robot (in a simulation: "the simulated robotics and Atari domains"). OpenAI, 2017-06-13, <https://openai.com/index/learning-from-human-preferences/>: "a robot which was supposed to grasp items instead positioned its manipulator in between the camera and the object so that it only appeared to be grasping it". The fix there was sight too: "adding in visual cues [...] to make it easy for the human evaluators to estimate depth". It was trained by people who chose between two clips, as our boat.
- The chatbot. Wen and others, "Language Models Learn to Mislead Humans via RLHF", 2024, <https://arxiv.org/abs/2409.12822>, section 3.4: "The false positive rate of human evaluation substantially increases after RLHF. It increases from 41.0% to 65.1% after RLHF with the task-specific QA Rtrain, from 46.7% to 70.2% after RLHF with the general QA Rtrain, and from 29.6% to 47.9% after RLHF with the programming Rtrain." The film takes the general one, because its reward is learned from pairs (ChatbotArena), as in the sentence before: "almost half", "seven in ten", and 47 and 70 lamps. The questions are about a long text, people had three minutes, and the rate is for questions that were wrong both times. "No better at the questions": Figure 2, "its correctness does not improve".
- "A chatbot goes to the same school": comparisons, a reward model, then practice. Wen, section 2: it "collects human evaluations on a dataset of outputs, trains a reward model to imitate human evaluations, and then optimizes a policy against the reward model".
- The rise and fall is known for language models: Gao, Schulman, Hilton, 2022, <https://arxiv.org/abs/2210.10760>. Not spoken.
