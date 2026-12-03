# Sources for the quantization film

We used [this revision of Qwen3-0.6B](https://huggingface.co/Qwen/Qwen3-0.6B/tree/c1899de289a04d12100db370d81485cdf75e47ca). The model stores the original weights as bfloat16. All answer runs use float32 arithmetic and the same chat template.

In each group, the signed weight with the largest absolute value sets the scale. The four-bit codes range from −8 to 7. The program rounds to the nearest code and clamps it to that range. A zero group stays zero. Each code times its scale gives the weight used in the model.

With that model revision in the local Hugging Face cache, run `uv run --offline data/answers.py` to repeat both prompts. The program prints the first sentence for the adult spider and checks the original prompt against `data/record.json`.

To export the lights and the full-table counts, run `uv run data/record.py`. Set `MODEL` to the model's safetensors file and `RUNS` to the folder containing `probe3/ladder.json`. The record includes the original answer file's SHA-256 hash and the table name, shape and samples.
