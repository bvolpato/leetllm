## Snowfall

The original LeetLLM Reasoning experiment used [NOAA GHCN-Daily station USC00456898 at Paradise, Mount Rainier](https://www.ncei.noaa.gov/data/global-historical-climatology-network-daily/access/USC00456898.csv). The twelve observations are the first twelve days with unflagged reports of 10 to 99 cm of new snow in the 1994–95 season, from October 15 to November 15, rounded to centimeters. The day numbers in the film count selected observations. The sum measures new snowfall on those days. The mountain illustration is original and schematic.

## Recorded answers

The original LeetLLM Reasoning film supplied the archived experiment in data/line.py, data/line.json and data/facts.json. The model was [Qwen3-0.6B](https://huggingface.co/Qwen/Qwen3-0.6B) with thinking mode off and greedy decoding. The exact question was “What is 15 + 10 + 33 + 33 + 14 + 20 + 48 + 18 + 38 + 13 + 33 + 13? Add one number at a time.” The first answer began with the supplied text “15 + 10 =”. For the second run, the experiment supplied the first six lines through the altered subtotal. The remaining text was generated afresh.

The two recorded answers and the edited prefix appear in evidence.json. The animation illustrates how the numbers relate. It does not reconstruct internal activity, token boundaries or generation speed. The independent sum is our arithmetic. This example was selected because the error persisted. It cannot establish how often that happens. The original film reports half precision. The original and edited continuations came from different batches, which can affect half-precision results.
