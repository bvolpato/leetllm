# LeetLLM cinema

Short films, up to six minutes, that teach one idea of AI. The mechanism itself is the place: a film builds the real thing (the tokens, the cache, the attention of a real model, with its real names and numbers) at a size that a camera can travel through. Each number on the screen comes from a program in the folder of the film, or from a source that was read.

This folder has the rules, the kit, the tools and the sources of the finished films. The movies are not in git, and nothing here is part of the web app or of the older lesson videos in `videos/`.

| File | What it is |
| --- | --- |
| [FORMAT.md](FORMAT.md) | How a film is clear and good to watch: the format, the language of the series, the bar |
| [CLEAR.md](CLEAR.md) | How to teach. It is above all other pages |
| [CRITIC.md](CRITIC.md) | How to judge a film |
| [STANDARD.md](STANDARD.md) | The standard of the first 16 films. History, but for its parts on sound, craft and truth |
| [tools/briefs/](tools/briefs) | One brief for each role: writer, cold reader, fact checker, director, viewer, critic |
| [tools/](tools) | The render tool, the lock, and the tools for readers and viewers |
| [kit/](kit) | The type, the light, the camera and the end card that all films share |
| [catalog.json](catalog.json) | The plan: 118 films with lessons, hook, idea, and a proposal for the world. 15 of them have no lesson in this repository |
| `films/<name>/` | One film |

## The films

Start with [Transformer, one layer at a time](films/transformer-3). It follows the same word through attention, the feed-forward network and the next layer. The arithmetic is in the [optional notes](films/transformer-3/under.md). The [detailed film](films/transformer-2) shows the measurements and experiments.

| Folder | Title | Length | Lessons |
| --- | --- | --- | --- |
| [transformer-3](films/transformer-3) | Transformer · One layer at a time | 4:40 | [transformer-architecture-end-to-end](https://leetllm.com/learn/transformer-architecture-end-to-end), [language-modeling-next-token-prediction](https://leetllm.com/learn/language-modeling-next-token-prediction) |
| [transformer-2](films/transformer-2) | Transformer · Detailed | 5:56 | [transformer-architecture-end-to-end](https://leetllm.com/learn/transformer-architecture-end-to-end), [language-modeling-next-token-prediction](https://leetllm.com/learn/language-modeling-next-token-prediction) |
| [hallucination-2](films/hallucination-2) | Hallucinations | 5:59 | [hallucination-detection-mitigation](https://leetllm.com/learn/hallucination-detection-mitigation), [design-production-rag-pipeline](https://leetllm.com/learn/design-production-rag-pipeline) |
| [descent-2](films/descent-2) | Gradient Descent | 5:57 | [optimization-algorithms-adam-schedulers](https://leetllm.com/learn/optimization-algorithms-adam-schedulers), [calculus-gradients-backpropagation-optimization](https://leetllm.com/learn/calculus-gradients-backpropagation-optimization) |
| [dice-2](films/dice-2) | Sampling | 5:55 | [decoding-strategies-greedy-beam-nucleus](https://leetllm.com/learn/decoding-strategies-greedy-beam-nucleus) |
| [diffusion-2](films/diffusion-2) | Diffusion | 5:37 | [image-generation-diffusion-models](https://leetllm.com/learn/image-generation-diffusion-models) |
| [quantization-2](films/quantization-2) | Quantization | 5:30 | [model-quantization-gptq-awq-gguf](https://leetllm.com/learn/model-quantization-gptq-awq-gguf) |
| [backprop-2](films/backprop-2) | Backpropagation | 4:35 | [calculus-gradients-backpropagation-optimization](https://leetllm.com/learn/calculus-gradients-backpropagation-optimization) |
| [moe-2](films/moe-2) | Mixture of Experts | 4:43 | [mixture-of-experts-architecture](https://leetllm.com/learn/mixture-of-experts-architecture) |
| [reasoning-2](films/reasoning-2) | Reasoning | 4:10 | [reasoning-models-test-time-compute](https://leetllm.com/learn/reasoning-models-test-time-compute), [chain-of-thought-advanced-prompting](https://leetllm.com/learn/chain-of-thought-advanced-prompting), [design-reasoning-agent-test-time-compute](https://leetllm.com/learn/design-reasoning-agent-test-time-compute) |
| [reward-hacking-2](films/reward-hacking-2) | Reward Hacking | 4:00 | [reward-modeling-from-preference-data](https://leetllm.com/learn/reward-modeling-from-preference-data) |
| [interpretability-2](films/interpretability-2) | Interpretability | 4:29 | [mechanistic-interpretability-sparse-autoencoders](https://leetllm.com/learn/mechanistic-interpretability-sparse-autoencoders) |
| [prompt-injection-2](films/prompt-injection-2) | Prompt Injection | 3:55 | [prompt-injection-defense-strategies](https://leetllm.com/learn/prompt-injection-defense-strategies) |
| [tokens](films/tokens) | Tokens: what an AI model reads | 5:00 | [tokenization-bpe-wordpiece-sentencepiece](https://leetllm.com/learn/tokenization-bpe-wordpiece-sentencepiece) |
| [attention-2](films/attention-2) | Why the elephant got a tree trunk: Attention | 6:00 | [scaled-dot-product-attention](https://leetllm.com/learn/scaled-dot-product-attention) |
| [kv-cache-2](films/kv-cache-2) | Why the first word is slow: the KV Cache | 5:58 | [kv-cache-paged-attention-llm-serving](https://leetllm.com/learn/kv-cache-paged-attention-llm-serving), [deep-dive-vllm](https://leetllm.com/learn/deep-dive-vllm) |

The first 16 cinematic films. They are beautiful and harder to follow, and they are remade one after the other. The names `-2` are remakes. Not all of the 16 have a master at full size.

| Folder | Title | Length | Lessons |
| --- | --- | --- | --- |
| [attention](films/attention) | How a Word Decides Where to Look | 3:18 | [scaled-dot-product-attention](https://leetllm.com/learn/scaled-dot-product-attention) |
| [transformer](films/transformer) | The Machine That Guesses One Word | 4:08 | [transformer-architecture-end-to-end](https://leetllm.com/learn/transformer-architecture-end-to-end), [language-modeling-next-token-prediction](https://leetllm.com/learn/language-modeling-next-token-prediction) |
| [tokenization](films/tokenization) | AI Cannot Read | 3:17 | [tokenization-bpe-wordpiece-sentencepiece](https://leetllm.com/learn/tokenization-bpe-wordpiece-sentencepiece) |
| [embeddings](films/embeddings) | A Town in the Middle of the Sea | 3:11 | [sentence-embeddings-contrastive-learning](https://leetllm.com/learn/sentence-embeddings-contrastive-learning), [embeddings-cosine-dot-product-quantization](https://leetllm.com/learn/embeddings-cosine-dot-product-quantization) |
| [backprop](films/backprop) | Who Is to Blame? | 3:59 | [calculus-gradients-backpropagation-optimization](https://leetllm.com/learn/calculus-gradients-backpropagation-optimization) |
| [descent](films/descent) | Walking Downhill in the Dark | 3:38 | [optimization-algorithms-adam-schedulers](https://leetllm.com/learn/optimization-algorithms-adam-schedulers) |
| [diffusion](films/diffusion) | Nobody Drew This Cat | 3:49 | [image-generation-diffusion-models](https://leetllm.com/learn/image-generation-diffusion-models) |
| [moe](films/moe) | Every Pipe Is Paid For | 3:26 | [mixture-of-experts-architecture](https://leetllm.com/learn/mixture-of-experts-architecture), [deep-dive-deepep](https://leetllm.com/learn/deep-dive-deepep) |
| [interpretability](films/interpretability) | This Card Is Wrong | 4:05 | [mechanistic-interpretability-sparse-autoencoders](https://leetllm.com/learn/mechanistic-interpretability-sparse-autoencoders) |
| [dice](films/dice) | The Dice Inside Every Answer | 3:28 | [decoding-strategies-greedy-beam-nucleus](https://leetllm.com/learn/decoding-strategies-greedy-beam-nucleus) |
| [hallucination](films/hallucination) | Why AI Lies With Confidence | 3:41 | [hallucination-detection-mitigation](https://leetllm.com/learn/hallucination-detection-mitigation), [design-production-rag-pipeline](https://leetllm.com/learn/design-production-rag-pipeline) |
| [reasoning](films/reasoning) | Are You Sure? | 4:29 | [reasoning-models-test-time-compute](https://leetllm.com/learn/reasoning-models-test-time-compute), [chain-of-thought-advanced-prompting](https://leetllm.com/learn/chain-of-thought-advanced-prompting), [design-reasoning-agent-test-time-compute](https://leetllm.com/learn/design-reasoning-agent-test-time-compute) |
| [reward-hacking](films/reward-hacking) | The Boat That Refused to Win | 3:46 | [reward-modeling-from-preference-data](https://leetllm.com/learn/reward-modeling-from-preference-data) |
| [prompt-injection](films/prompt-injection) | The Email That Hacked an AI | 3:49 | [prompt-injection-defense-strategies](https://leetllm.com/learn/prompt-injection-defense-strategies) |
| [kv-cache](films/kv-cache) | It Reads You Once | 3:47 | [kv-cache-paged-attention-llm-serving](https://leetllm.com/learn/kv-cache-paged-attention-llm-serving), [deep-dive-vllm](https://leetllm.com/learn/deep-dive-vllm) |
| [quantization](films/quantization) | Raise Your Hand When You Hear It | 3:55 | [model-quantization-gptq-awq-gguf](https://leetllm.com/learn/model-quantization-gptq-awq-gguf) |

## How a film is made

1. **Writer:** a mystery that a real model made, one worked example with real numbers, the script, the programs (`data/`), and the sources. The voice is made, so all times are known.
2. **Cold readers** hear each sentence one time, with no picture, and answer a quiz. The script changes until it is clean. `tools/density.py` measures how much it asks of a listener.
3. **Fact checker:** tests each claim, runs the programs again, and writes `facts-review.md`.
4. **Director:** a flat animatic first, then three stills of the place (a gate), then the set pieces, the film, the score and the effects. The words, the numbers and the labels do not change any more.
5. **Viewers without notes** get only frames and the words that are heard: what happened, what is it called, quiz, where was it boring. They see the animatic and each draft.
6. **Critic:** eight scores against the bar, at most five changes.
7. **Master:** 1920 x 1080 at 30 frames a second.

## Make and render a film

You need Node.js 22.18 or newer, pnpm, [uv](https://docs.astral.sh/uv/), FFmpeg, rsync, and Chrome or Chromium for the GPU. The voice (Kokoro) and the speech recognizer run on your machine. The tools use POSIX locks, so they run on macOS and Linux.

Start in `videos/cinema`. Build the [Vizmatic revision](https://github.com/bvolpato/vizmatic/commit/45835c156100a06ba23addba4ef523b6ac21af66) used to check the new films. If you already have a build, link it here instead of cloning it again.

```sh
git clone https://github.com/bvolpato/vizmatic ../../../vizmatic
git -C ../../../vizmatic checkout --detach 45835c156100a06ba23addba4ef523b6ac21af66
(cd ../../../vizmatic && pnpm install --frozen-lockfile && pnpm build)
mkdir -p node_modules && ln -s ../../../../vizmatic node_modules/vizmatic
```

Each film's `library.txt` records its Vizmatic revision. A different build can change the pictures. Run `tools/unpack.py` before checking the films. For `hallucination-2`, also [generate both orchard images](films/hallucination-2/README.md#render). Keep the sibling folders `transformer-2` and `moe` for `transformer-3` and `moe-2`, respectively.

### Attention and KV Cache

For `attention-2` and `kv-cache-2`, use [Vizmatic commit 0a541373](https://github.com/bvolpato/vizmatic/commit/0a541373585cc6822040b091fdab715db749d2bf) from PR 221. The tabletop API changed before the merge. Use pnpm 11.1.0. The links in the two film folders take precedence over the shared build.

```sh
git clone https://github.com/bvolpato/vizmatic ../../../vizmatic-221
git -C ../../../vizmatic-221 fetch origin refs/pull/221/head
git -C ../../../vizmatic-221 checkout --detach 0a541373585cc6822040b091fdab715db749d2bf
(cd ../../../vizmatic-221 && pnpm install --frozen-lockfile && pnpm build)
for film in attention-2 kv-cache-2; do
  mkdir -p "films/$film/node_modules"
  ln -s "$(cd ../../../vizmatic-221 && pwd)" "films/$film/node_modules/vizmatic"
done
tools/unpack.py attention-2
```

Run the CLI in each of these film folders with `node node_modules/vizmatic/dist/cli.js`. Sampled frames matched the original build. The tabletop checker reports layout errors in both views. See [Attention](films/attention-2/README.md) and [KV Cache](films/kv-cache-2/README.md) for the limits of these checks.

### Sound and stills

```sh
tools/unpack.py                                   # the data that git keeps in a small form
cd films/tokens
V="node ../../node_modules/vizmatic/dist/cli.js"
$V narrated voice .                               # the takes of the voice, into audio/
$V narrated marks . && $V narrated score .        # the sound marks and the music
$V narrated mix .                                 # narration.wav
$V film film.ts --frame 60 --width 1280 --out stills
```

Many of the first 16 films also have a program for their effects (`sfx.py`, `sound.py`, `score.py`), which runs before the mix. The README of a film has its order.

**Render:**

```sh
tools/render.py tokens --draft                    # 768 px, 15 frames a second
tools/render.py tokens --final                    # 1920 px, 30 frames a second
```

It draws the film in parts, checks each part for damaged frames, goes on where it stopped, and writes `films/tokens/dist/`. Everything else that is heavy runs through `tools/one.py <command>`: one heavy command at a time.

**Start a new film:** `node new.mjs <slug>` makes the folder from its entry in `catalog.json`. Then follow [tools/briefs/writer.md](tools/briefs/writer.md).

| Variable | What it is | Default |
| --- | --- | --- |
| `VIZMATIC` | The folder of a build of Vizmatic, for `tools/render.py` | `node_modules/vizmatic` of the film, then of this folder |
| `LEETLLM_CINEMA_CACHE` | Locks, copies, parts, scratch files | `leetllm-cinema` in the cache folder of the user |
| `LEETLLM_CINEMA_STUDIO` | The folder with `films/` and `kit/` | this folder |

The programs in `films/*/data` keep their downloads in `~/.cache/leetllm-cinema/<film>`. In the pages of the films, `scratch/` is a working folder of their makers that is not in git.

## Watch offline

After rendering a film, export it by topic name. Run the following commands in `videos/cinema` to make an offline player for the step-by-step lesson and a separate excerpt about one layer.

```sh
tools/one.py node tools/room/export.mjs transformer-lesson
node tools/room/build.mjs
tools/one.py node tools/room/excerpt.mjs
```

Open `screening/index.html` in a browser. The player has captions, chapter links, a transcript, experiment notes and a practice question. The excerpt is `screening/transformer-layer.mp4`. To start the full lesson at attention, open `index.html?chapter=attention#transformer-lesson`.

To add the detailed version, export `transformer` and rebuild the player. When both versions are present, the player opens the shorter one first. For the other topics, use the folder name without `-2`. The player works with any subset of the topics. You can pass several names to the export command. Set `EDITION=draft` to use draft renders. Set `SHOW` on each command to use a different output folder. Export replaces files for the named topics.

To make the optional preview, export the twelve masters listed in `names` in [films.mjs](tools/room/films.mjs). Install ImageMagick, run `tools/one.py node tools/room/preview.mjs render`, then rebuild the player.

## What is not in git

| What | How to get it back |
| --- | --- |
| Movies, stills, sheets | `tools/render.py`, or the `film` command |
| The takes of the voice (`audio/`), `narration.wav`, music, effects | `narrated voice`, `marks`, `score`, `mix`, and the sound program of the film. The words and their times are in `timing.json` |
| Posters at full size | `poster.ts` or `scenes/poster.ts` of the film. `poster.jpg` is a small copy |
| Large data and pictures | `tools/unpack.py` makes them from `.xz` and `.webp` files. What a program makes is in the README of the film (`tokenization`, `embeddings`, `moe`) |
| Models and data sets | The programs in `data/` download them |

## Licenses

The code and the pages have the license of this repository. Other parts:

- **Fonts:** each has its license beside it. SIL Open Font License 1.1: Archivo, Geist, Instrument Serif, JetBrains Mono (`kit/fonts`), Inter (`dice-2/fonts`), Bricolage Grotesque, League Gothic, Alfa Slab One, Holtwood One SC, Nothing You Could Do, Klee One, Bad Script, Long Cang, Old Standard, Abril Fatface, Gloock, Courier Prime, Libre Caslon Text, Padauk, Noto Serif SC, Noto Sans Myanmar (outlines in `tokens`). Apache License 2.0: Homemade Apple.
- **Photographs** (`interpretability`): Wikimedia Commons, public domain, CC BY 2.0 and CC BY 4.0. [Authors and changes](films/interpretability/README.md#pictures-that-are-photographs).
- **Drawings** (`diffusion`): Quick, Draw! by Google, CC BY 4.0.
- **Texts in the public domain:** *Alice's Adventures in Wonderland* (`kv-cache-2`), *Macbeth* (`kv-cache`), the letters of John Walter and Benjamin Franklin (`tokenization`).
- **Other texts and data:** the Universal Declaration of Human Rights from UDHR in Unicode (`tokens`, `tokenization`); passages of Wikipedia with the names of the articles in the README of the film: text8 of 2006 (`tokenization`), GFDL / CC BY-SA 3.0, and later editions (`tokenization`, `embeddings`, `transformer-2`), GFDL / CC BY-SA 4.0; GeoNames, CC BY 4.0, and Natural Earth, public domain (`embeddings`); the Caselaw Access Project (`hallucination`); NOAA (`reasoning`).
- **Weights of models, or numbers made of them:** Gemma Scope 2 by Google DeepMind, CC BY 4.0 (`interpretability/data/forest.json`); OPUS-MT, CC BY 4.0 (`attention-2`); Qwen3-0.6B (`kv-cache`) and Kokoro-82M (`quantization`), Apache License 2.0; GPT-2, MIT (`backprop`).
- **Models:** `sources.md` of a film names each model. The answers in `data/` are from our runs. They can be false, also about people and court cases.
- Short quotations of papers and web pages in `sources.md` and `facts-review.md` are there as evidence, each with its link.
