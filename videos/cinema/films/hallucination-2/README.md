# Hallucination

This LeetLLM film follows a fictional orchard keeper, Marla Quenderby. A tree represents each day of the year. The model answers are experiment records and can contain invented dates and biographical details. [Experiment notes](under.md) explain the comparison with 100 historical figures.

## Render

Install the Vizmatic revision listed in `library.txt` in the cinema workspace. From this folder, generate the two image files and inspect a frame.

```sh
mkdir -p plates
uv run look/bake_trees.py
uv run look/bake_ground.py
npx vizmatic film film.ts --frame 8 --width 480 --out stills
```

The repository omits the generated images, recordings, audio mix and video. The saved script and word timings drive the animation. The voice and mix settings are in `film.json`. The music is in `score.json`.

## Evidence and credits

The saved results in `data/` suffice to render the film. To rerun the model experiments, set `GEMMA_MODEL_DIR` to a local copy of Google's Gemma 3 4B IT from [Unsloth](https://huggingface.co/unsloth/gemma-3-4b-it/tree/bf46152c47f5dd20b896357cb51abc4c03b8ee8c). The scripts use the CPU. Each entry in `people-list.json` includes its [Wikidata](https://www.wikidata.org/) item ID. Wikidata publishes structured data under CC0.

- [Mata v. Avianca sanctions order](https://www.nhd.uscourts.gov/sites/default/files/pdf/Mata-v-Avianca-sanctions-order.PDF)
- [Royal Museums Greenwich on Grace Darling](https://www.rmg.co.uk/stories/maritime-history/grace-darling)
- [Kandpal et al. on rare knowledge](https://arxiv.org/abs/2211.08411)
- [Kalai et al. on incentives to guess](https://arxiv.org/abs/2509.04664)
- [OpenAI on hallucinations and SimpleQA results](https://openai.com/index/why-language-models-hallucinate/)
- [Farquhar et al. on uncertainty across answers](https://pmc.ncbi.nlm.nih.gov/articles/PMC11186750/)
