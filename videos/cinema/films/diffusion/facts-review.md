# Facts review: diffusion

This check is of `script.json` from 2026-11-29 02:48. This script is sound. I found no false line. The claim at the end, that I expected to break, got stronger: I ran the intervention that was missing, and it holds. Two lines should change.

## Lines that should change, worst first

| # | Old | New | Why |
| --- | --- | --- | --- |
| 1 | "Which of this is mist? The true answer is: all of it." | "What is behind this mist? The true answer is: nothing." | At the start the machine's own answer for the mist is exactly "all of it". Its split gives mist = window when nothing else is left (agreement 1.000). What is untrue is the drawing that it names behind the mist. A listener believes that it gets the mist wrong. |
| 2 | "And over each drawing, a sign that says what it was." | "And over nearly every drawing, a sign that says what it was." | One time in ten the sign is empty (`train.py`). |

## All claims

| Sentence | Verdict | Evidence | Replacement |
| --- | --- | --- | --- |
| "Breathe on a cold window, and sometimes a stranger's drawing comes back." | TRUE | Aitken, Nature 90, 619 (1913). I read the passage in the saved page: "the appearance of the deposit depends very much on the treatment the surface may have previously received." | Keep |
| "Image machines like Stable Diffusion start like this: from random noise, with nothing behind it." | TRUE BUT CAREFUL | Hugging Face page: "initial random noise", "pure noise". True for text to image. The noise is in a compressed picture and not in pixels. | Keep |
| "nobody taught them to draw. They were taught to see through mist." | TRUE | "trained to denoise random Gaussian noise". | Keep |
| "Mist comes in: a little, or almost all the way." | TRUE | t from 0 to almost 1. | Keep |
| "We put it there, so we know the answer, drop by drop." | TRUE | `train.py`. | Keep |
| "It answers. It is wrong. It is corrected." | TRUE BUT CAREFUL | The answer in the picture is from the finished machine, on a drawing that it was taught with. The drawing is 0.764 right. The mist that it names is 0.971 right. "Wrong" is true of the drawing, so the picture must show the drawing. | Keep |
| "Sixty thousand cats, by strangers. Flowers. Fish." | TRUE | Rows 0 to 59,999 of each word. 59,998 of the cats are different. | Keep |
| "But it has never met a window with nothing behind it. So it looks for the cat." | TRUE BUT CAREFUL | True of the training. The last steps of training are nearly pure mist. That it looks for a cat is caused by the sign: with the sign of flower or fish its first guess is the mean flower (0.998) or the mean fish (0.995), run again. | Keep |
| "Its first guess is a blur. The average of every cat it has seen." | TRUE | 0.997 for this window, at least 0.988 of 256. | Keep |
| "Clear the glass in one go, and that is all you get." | TRUE | One step: 0.30 with the cat. | Keep |
| "Ten breaths in. Nine tenths of the window is still mist. You see nothing." | TRUE BUT CAREFUL | 90.5 percent of the variance. The window already agrees 0.44 with the cat, so the picture must use the real drops. In `k10.png` I see no cat. | Keep |
| "It sees this. One round ear. One pointed." | TRUE | 0.918 with the end (run again). The left ear is round, and the right ear is pointed. | Keep |
| "The other forty breaths are mostly wiping." | TRUE BUT CAREFUL | The guess does not change much after breath ten. But if all other mist is changed at breath ten, another cat comes (0.43). "Mostly" is needed. | Keep |
| "The same mist, drop for drop. Flower. Fish." | TRUE | Same seed, only the word changes. | Keep |
| "A prompt is not an order. It is a story about what used to be here." | TRUE BUT CAREFUL | Figure of speech. True of this machine. Large machines push harder on the word (guidance). | Keep |
| "So we taught one with only ten. The same mist. And yes: number four, line for line." | TRUE | Run again: row 3, agreement 1.000. | Keep |
| "What it remembers, it copies. The big ones have been caught at it." | TRUE BUT CAREFUL | 256 of 256 for ten drawings. Carlini 2023, abstract read: "we extract over a thousand training examples from state-of-the-art models". The first sentence is a law from one run. | "What it knows by heart, it copies. The big ones have been caught at it." |
| "We searched all sixty thousand for the closest one ... A third of the cat goes dark." | TRUE | Row 29718, 0.606. I searched also with moves of 3 places, and for the drawing that lets most light through among the near ones: 65.8 percent. It is the same third. | Keep |
| "We checked: two of them are in both. Only two." | TRUE | Run again: 19273 and 95497, 21856 and 105804. It is byte for byte, so near copies are not counted. | Keep |
| "The same cat." | TRUE BUT CAREFUL | 0.926, 90 percent of the line. It is seed 0, rank 146 of 256, so it was not picked. The round ear is open in B, and the film shows it. | Keep |
| "How can two machines find one cat that nobody drew?" | TRUE BUT CAREFUL | Nothing close in the 120,000 cats that were searched. | Keep |
| "By pure chance, its drops already lie a little like this cat. More than like any of the sixty thousand." | TRUE | 0.330 against 0.154 (moved and mirrored). I ran the intervention on 64 windows. If only this lean is taken out of the mist, another cat comes (0.00 for this window, median -0.06). If an equal part along another cat is taken out, the same cat comes (0.88, median 0.98). If other mist is given this lean, the cat is mostly the same (0.66, median 0.72, against 0.17 without). So the lean is a cause and not only a result. | Keep |
| "You have done this too. You have seen a face in a cloud." | TRUE | | Keep |
| "Chance scattered the drops. Strangers taught it what a cat is. Nobody drew this cat. Everybody did." | TRUE BUT CAREFUL | Change the mist: another cat (0.19). Change all drawings but two: the same cat. The last line is a figure of speech on this. | Keep |

## Pictures

1. The lamps behind the glass are what it believes, and a viewer may take them for the truth. The treatment knows it.
2. "A third goes dark" compares with a drawing that was mirrored and moved to its best place. The pane must be seen to turn over, or the slide looks like a plain one. The cats of the turn slide with no move.
3. `meta.json` still has the old title and "run time backward", which is not in the film.
4. The credit "Drawings: Quick, Draw! by Google, CC BY 4.0" must be on the end card.

## What I ran

The programs of the checker (not in git): `diff1.py` (the lean, the search, the ten, breath ten), `diff2.py` (the first guess for each sign), `dup.py` (cats in both halves). I did not train the machines again. The claims are for these three trained machines, with other seeds of the mist.
