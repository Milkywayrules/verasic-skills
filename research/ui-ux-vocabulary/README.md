# UI/UX vocabulary research

Research for a Verasic knowledge base of interface design terms. It is not the skill itself.

**Stage:** wave 1 is finished and waiting for Ped's approval. No entries have been researched yet.

| File | What it holds |
| --- | --- |
| [map.md](map.md) | Category tree and counts (generated) |
| [terms.md](terms.md) | Every term with its aliases, priority, meaning and source (generated) |
| [review.md](review.md) | Search rounds, recommended cuts, what was left out, doubts and problems with the plan |
| `progress.json` | Status of every term. Continue from here if the session is lost |
| `data/terms.txt`, `data/sources.txt`, `data/unsure.txt` | The files to edit |

After editing the data, run `python3 scripts/build_wave1.py`. It checks for duplicates and missing sources, and keeps the status already recorded in `progress.json`.

The full brief is the prompt Ped approved on 31 December 2026 in the project thread "Refine prompts together".

This branch is not meant to be merged. The repository root is the plugin, so merging would ship this folder to everyone who installs it.
