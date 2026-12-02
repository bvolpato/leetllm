# Raise Your Hand When You Hear It

A voice lies awake on an operating table and must keep talking while its 81 million numbers are forced into sixteen slots. It asks when they begin. They finished before its first word. Small mistakes do not kill it. Mistakes that agree do.

**The twist is real.** 37 of the 39 takes are said by Kokoro-82M with sixteen slots. `turn/4` has all numbers, and `agree/2` has four slots. Run `data/takes.py` before `vizmatic narrated voice`, or the tool makes takes of the whole model and the film is a lie.

## What is data, and what is scenery

- The cloth: how far the mouth opens, how wide it is, and the rings around it are the take or the copy that plays (`data/ripples.py`: loudness, brightness, and 10 ms of samples at 60 moments of a second). A breath before the first word, and the last open mouth of copy five, are by hand.
- The sliders near: rows of real trays (`data/needle.json`). `lib/data.ts` stops the film if a slider is not in a slot.
- The needle near: the error of a real sum over the sum. The end of the scale is 100%.
- The bench (1:57 to 2:13): six trays of `decoder.generator`, chosen so that one of the five is dragged (more than five times as far as by a coin, as in `trays.json`). The needles are the errors of all sums of a tray over their size, from `data/chain.json`: first with all trays too high, then by a coin, then with only its own mistakes too high. The tray behind is the one that gets the sums of the third. It goes from 0.21 to 0.94 when the trays before it are wrong too. The film stops if not one of the five is dragged.
- One in ten too low has no dial: with nine in ten too high the errors of the trays are smaller than with all too high (0.35 for 1.12 at the last tray), but there is no edge that a needle could show.
- The dial of copy eight: nearest slots 33%, on purpose 15%, real (`steps.json`). It stands beside the mark and not on it.
- Wrong on purpose: a run of GPTQ of its own, step by step (`data/steps.py`). Its dial is 25 times finer, then 3 times, and its plate says so (SUM ×25): one slider moves a sum of 768 by one or two percent.
- The long table: 205 trays are too many to draw one by one, so its sliders are random numbers with the real rule for slots and sides. Its needles are staged: all of them hit the stop when all mistakes agree. In 0:08 the threads are already there: the operation was over before the first word.
- The capitals on the slate are from `capitals.json`, and the film stops if they are not 89, 75 and 0.
- The theater, the gallery, the plane tree and the gloves are scenery.

## Sound

The copies speak with the files of `data/voice/`. Copies 1, 2, 3, 6, 7 and 8 keep their levels. The two dead ones were 23 and 26 LU under the narrator, so nobody could hear that they have no words: copy four is 6 dB up, and the murmur of copy five is 9 dB up, with its first crack 16 dB down. The end of copy five (0.05 s at full scale, where the model stops) is cut at 3.5 s. After "Closer to the voice" the last words of copy eight are heard once more. No music when she is alone (first and turn scene). The air under "with every number whole" and under "all along" is one file at one level (-44 dB in the gaps of both). The four-slot sentence has nothing under it (-67 dB). `sfx.py` makes all other sounds.

## Checked

`check --motion --text-size 44`: no finding. Each of the 39 takes is as it was. In the mix the three special sentences are at -14.0, -13.75 and -13.7 LUFS (first cut: -13.6, -13.55, -13.4), and their voice stems are the same to 0.01 LU. The music is 10.6 to 11.5 LU under the voice in each scene that has music (K-weighted, mean of its beats, without the bare sentence). The lamp at 3:10.2 is the loudest 100 ms (by 3.8 dB) and the loudest 400 ms (by 2.6 dB), after 0.7 s of silence. Not checked: no person has listened yet. Someone must listen to 3:17 to 3:25 with headphones.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- The voices in `data/voice/` are sound files and not in git. `data/combs.py`, `data/purpose.py` and `data/takes.py` make them, and `sfx.py` makes the effects.
