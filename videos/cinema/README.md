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
| [catalog.json](catalog.json) | The plan: films with lessons, hook, idea, and a proposal for the world |
| `films/<name>/` | One film |

## The films

In the clear format, the model for all new films:

| Folder | Title | Length | Lessons |
| --- | --- | --- | --- |
| [tokens](films/tokens) | Tokens: what an AI model reads | 5:00 | [tokenization-bpe-wordpiece-sentencepiece](https://leetllm.com/learn/tokenization-bpe-wordpiece-sentencepiece) |
| [attention-2](films/attention-2) | Why the elephant got a tree trunk: Attention | 6:00 | [scaled-dot-product-attention](https://leetllm.com/learn/scaled-dot-product-attention) |
| [kv-cache-2](films/kv-cache-2) | Why the first word is slow: the KV Cache | 5:58 | [kv-cache-paged-attention-llm-serving](https://leetllm.com/learn/kv-cache-paged-attention-llm-serving), [deep-dive-vllm](https://leetllm.com/learn/deep-dive-vllm) |

The first 16 cinematic films. They are beautiful and harder to follow, and they are remade one after the other. The names `-2` are remakes. Not all of the 16 have a master at full size.

| Folder | Title | Length | Lessons |
| --- | --- | --- | --- |
| [attention](films/attention) | How a Word Decides Where to Look | 3:18 | [scaled-dot-product-attention](https://leetllm.com/learn/scaled-dot-product-attention) |
| [transformer](films/transformer) | The Machine That Guesses One Word | 4:08 | [transformer-architecture-end-to-end](https://leetllm.com/learn/transformer-architecture-end-to-end), [language-modeling-next-token-prediction](https://leetllm.com/learn/language-modeling-next-token-prediction) |
| [tokenization](films/tokenization) | AI Cannot Read | 3:17 | [tokenization-bpe-wordpiece-sentencepiece](https://leetllm.com/learn/tokenization-bpe-wordpiece-sentencepiece) |
| [embeddings](films/embeddings) | A Town in the Middle of the Sea | 3:11 | [word-embeddings-contextual-representations](https://leetllm.com/learn/word-embeddings-contextual-representations), [dimensionality-reduction-embeddings](https://leetllm.com/learn/dimensionality-reduction-embeddings), [embeddings-cosine-dot-product-quantization](https://leetllm.com/learn/embeddings-cosine-dot-product-quantization) |
| [backprop](films/backprop) | Who Is to Blame? | 3:59 | [calculus-gradients-backpropagation-optimization](https://leetllm.com/learn/calculus-gradients-backpropagation-optimization), [training-backpropagation-gradient-descent](https://leetllm.com/learn/training-backpropagation-gradient-descent) |
| [descent](films/descent) | Walking Downhill in the Dark | 3:38 | [optimization-algorithms-adam-schedulers](https://leetllm.com/learn/optimization-algorithms-adam-schedulers) |
| [diffusion](films/diffusion) | Nobody Drew This Cat | 3:49 | [image-generation-diffusion-models](https://leetllm.com/learn/image-generation-diffusion-models) |
| [moe](films/moe) | Every Pipe Is Paid For | 3:26 | [mixture-of-experts-architecture](https://leetllm.com/learn/mixture-of-experts-architecture), [deep-dive-deepep](https://leetllm.com/learn/deep-dive-deepep) |
| [interpretability](films/interpretability) | This Card Is Wrong | 4:05 | [mechanistic-interpretability-sparse-autoencoders](https://leetllm.com/learn/mechanistic-interpretability-sparse-autoencoders) |
| [dice](films/dice) | The Dice Inside Every Answer | 3:28 | [decoding-strategies-greedy-beam-nucleus](https://leetllm.com/learn/decoding-strategies-greedy-beam-nucleus), [decoding-algorithms](https://leetllm.com/learn/decoding-algorithms) |
| [hallucination](films/hallucination) | Why AI Lies With Confidence | 3:41 | [hallucination-detection-mitigation](https://leetllm.com/learn/hallucination-detection-mitigation), [rag-evaluation-faithfulness-relevance](https://leetllm.com/learn/rag-evaluation-faithfulness-relevance) |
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

**Vizmatic.** The films use parts of [Vizmatic](https://github.com/bvolpato/vizmatic) that are on its GitHub main and not in the npm release yet (`vizmatic/tabletop`, `vizmatic/parts`). Build it, and link it into this folder:

```sh
git clone https://github.com/bvolpato/vizmatic ../../../vizmatic
(cd ../../../vizmatic && pnpm install --frozen-lockfile && pnpm build)
mkdir -p node_modules && ln -s ../../../../vizmatic node_modules/vizmatic
```

`library.txt` of a film names the commit that the film was made with. A newer Vizmatic can draw other pixels. Seventeen of the films type-check and draw stills on main at `45835c15`. **`attention-2` and `kv-cache-2` do not run on main yet:** they use the tabletop layer as it was before its merge, with other names.

**Make the sound and look at a still:**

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

- **Fonts:** each has its license beside it. SIL Open Font License 1.1: Archivo, Geist, Instrument Serif, JetBrains Mono (`kit/fonts`), Bricolage Grotesque, League Gothic, Alfa Slab One, Holtwood One SC, Nothing You Could Do, Klee One, Bad Script, Long Cang, Old Standard, Abril Fatface, Gloock, Courier Prime, Libre Caslon Text, Padauk, Noto Serif SC, Noto Sans Myanmar (outlines in `tokens`). Apache License 2.0: Homemade Apple.
- **Photographs** (`interpretability`): Wikimedia Commons, public domain, CC BY 2.0 and CC BY 4.0. [Authors and changes](films/interpretability/README.md#pictures-that-are-photographs).
- **Drawings** (`diffusion`): Quick, Draw! by Google, CC BY 4.0.
- **Texts in the public domain:** *Alice's Adventures in Wonderland* (`kv-cache-2`), *Macbeth* (`kv-cache`), the letters of John Walter and Benjamin Franklin (`tokenization`).
- **Other texts and data:** the Universal Declaration of Human Rights from UDHR in Unicode (`tokens`, `tokenization`); passages of Wikipedia with the names of the articles in the README of the film: text8 of 2006 (`tokenization`), GFDL / CC BY-SA 3.0, and later editions (`tokenization`, `embeddings`), GFDL / CC BY-SA 4.0; GeoNames, CC BY 4.0, and Natural Earth, public domain (`embeddings`); the Caselaw Access Project (`hallucination`); NOAA (`reasoning`).
- **Weights of models, or numbers made of them:** Gemma Scope 2 by Google DeepMind, CC BY 4.0 (`interpretability/data/forest.json`); OPUS-MT, CC BY 4.0 (`attention-2`); Qwen3-0.6B (`kv-cache`) and Kokoro-82M (`quantization`), Apache License 2.0; GPT-2, MIT (`backprop`).
- **Models:** `sources.md` of a film names each model. The answers in `data/` are from our runs. They can be false, also about people and court cases.
- Short quotations of papers and web pages in `sources.md` and `facts-review.md` are there as evidence, each with its link.
