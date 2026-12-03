# Inside the transformer

This lesson follows GPT-2 from the input tokens to the next prediction. [Sources](sources.md) maps the narration to the measurements and explains what the attention interventions can show. [The storyboard](storyboard.md) and [the scene notes](setpieces.md) describe the original design. The final scenes use `film.ts` and `lib/`.

From `videos/cinema`, run `tools/unpack.py transformer-2`. Follow the shared cinema build instructions with the Vizmatic revision in `library.txt`. The saved measurements and timing support silent previews without model downloads. The narrated build needs a new audio mix.

The measurement scripts in `data/` use locally cached model files. To repeat a run, cache the revision named in the corresponding script first. The two probe folders contain the original 336 candidate lines, including duplicates.

## Wikipedia extracts

Each file in `data/wiki` contains the first 1,023 GPT-2 tokens of an English Wikipedia article. The experiments use only this portion. The article histories list the contributors. The extracts retain the [CC BY-SA 4.0 license](https://creativecommons.org/licenses/by-sa/4.0/).

- [James Webb Space Telescope](https://en.wikipedia.org/?curid=434221)
- [2023 Turkey–Syria earthquakes](https://en.wikipedia.org/?curid=72956318)
- [Artemis I](https://en.wikipedia.org/?curid=36641570)
- [Barbie (film)](https://en.wikipedia.org/?curid=69091250)
- [COVID-19 vaccine](https://en.wikipedia.org/?curid=63319438)
- [2022 FIFA World Cup final](https://en.wikipedia.org/?curid=70432805)
- [Ever Given](https://en.wikipedia.org/?curid=67195909)
- [ChatGPT](https://en.wikipedia.org/?curid=72417803)
- [Dune: Part Two](https://en.wikipedia.org/?curid=63790171)
- [2024 Summer Olympics](https://en.wikipedia.org/?curid=8351239)
