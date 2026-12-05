# Briefs

Each role of a film is a fresh person or a fresh AI agent that gets only its brief, the pages that the brief names, and a task (the name of the film, the folder to write to). The **showrunner** plans the list of films, reads each page, decides at the gates, and starts the master.

| Brief | Who it is | When |
| --- | --- | --- |
| [writer.md](writer.md) | Finds the mystery, proves each number, writes the script | First |
| [cold-reader.md](cold-reader.md) | Reads only the words, one time | After each script |
| [fact-checker.md](fact-checker.md) | Tests each claim, runs the programs again | After each script, and again after the pictures |
| [director.md](director.md) | Makes the animatic, the place and the film | After the script is locked |
| [viewer.md](viewer.md) | Gets frames and heard words, no notes | On the animatic and on each draft |
| [critic.md](critic.md) | Scores the film against the bar | On each whole draft |

Rules for all of them:

- **One heavy command at a time.** Everything that draws, encodes, opens a browser, runs a model, a test suite, a build, a speech recognizer or a scan of many files goes through `tools/one.py <command>`. It waits for its turn and runs with low priority. `tools/render.py` takes the same turn by itself. Draw few stills: think before you draw. Stop only a process that you started.
- **Delete nothing.** Write each run to a new folder with a new name. A tool may overwrite a file that it made.
- **Scratch files** go to `$LEETLLM_CINEMA_CACHE/<film>/` (the default is `leetllm-cinema` in the cache folder of the user). Below, this folder is named `scratch/`.
- A report never says more than the picture or the run shows.
- Web pages may be read. No personal detail goes into a request.
- The pages are in simple English.
