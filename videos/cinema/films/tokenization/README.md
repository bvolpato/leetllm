# AI Cannot Read

A model never gets your letters. It gets numbered pieces that somebody cut by counting. The cut decides what the model can see and what a language costs.

The first version of the film about tokens. [tokens](../tokens) is the new one, and it teaches better: this film tells the idea inside of a comparison, and never says the word "token".

## World

A printing shop by day: a steel stone, brass rules, a furnace, a tall window. Metal is mirrored, and what it prints reads right. White is the window and the paper. Orange is the fire of casting and counting. Black is ink. Brass is the gauge and the counter.

The film starts with the slug on the paper. In the first second and a half it opens like a lid from its own burn. So its letters are upside down, and they stand in the order of the burn. Turn the frame by 180 degrees, and the same letters read from right to left, as type does. In the tongs, the slug reads from right to left.

## Files

`film.ts` and `scenes/` have one file for each scene. `lib/shop.ts` has the light and the materials. The things are in `lib/brand.ts` (the slug), `stick.ts`, `row.ts` (ten sorts), `box.ts` (the counter), `grid.ts` (trays and cases), `page.ts`, `galley.ts` (the turn), `crack.ts` (the letter), `pile.ts`, `proofs.ts` (the eight words) and `wall.ts`. `lib/data.ts` stops the film when a number is not in the data. `lib/bake.ts` makes the noise one time, so that the GPU reads it.

To build: `vizmatic narrated voice .`, then `score`, then `mix`. Then render with `../../tools/render.py tokenization --draft`.

## What is a drawing

`sources.md` has the list, under "Pictures". It also has the source of each line.

## Checked

- `tsc` has no error. `vizmatic check film.ts --motion --text-size 44`: see the last line of this list. The numbers in the picture are things of the world, and not text marks, so the check cannot measure them.
- The mix is at -14.0 LUFS, with a peak of -1.5 dB. The music is 10.1 LU under the voice, K-weighted over the whole band (-28.1 and -18.0 LUFS).
- From 2:24.5 to 2:25.2 the sound falls from -37 to -61 dB. The blow of the turn is at 2:28.5: -8.6 LUFS over 0.4 s, the loudest moment of the film (the next one is -9.3).
- A transcript of the 33 takes finds each word, but for numbers in digits and words that sound the same. It found "lead" spoken as "leed", which is corrected.
- The tray of 81 and 198, and the pieces of the small cases, stop the film when the data changes.
- The check had no finding in 13 sampled moments and 5,908 frames. It is from before the last changes: one take ("lead" is spoken as "led"), two borders, the counter, the two papers, and 16 samples in each picture.

## Not checked

- The film at full speed with ears.
- The cost of a frame on a free GPU. Other renders used the GPU during each measurement.

## In this repository

- `library.txt` names the Vizmatic that the film was made with.
- Not in git: the takes of the voice (`audio/`), the music, the effects, the mix (`narration.wav`), stills and movies. [The README of the studio](../../README.md) says how to make them.
- `assets/sheets/*.json` (26 MB, letters as fields of distances) are not in git. Run `uv run data/atlas.py`, and `../../tools/unpack.py tokenization` for the sheet `rivers`.
- Text: article 1 of the Universal Declaration of Human Rights (UDHR in Unicode), passages of the English Wikipedia of 2006 (text8: article [Albedo](https://en.wikipedia.org/wiki/Albedo) in `data/pile.json`, article [Alberta](https://en.wikipedia.org/wiki/Alberta) in `data/page.json`), GFDL / CC BY-SA 3.0, ten lines of the [Shan Wikipedia](https://shn.wikipedia.org) of 2026 (pages of the categories of rivers and of units of time, the sheet `rivers`), GFDL / CC BY-SA 4.0, and the letters of John Walter from 1783 to 1789 (public domain).
- Fonts: Libre Caslon Text and Padauk, SIL Open Font License 1.1 (`assets/fonts`).
