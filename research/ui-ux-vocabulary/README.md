# UI/UX vocabulary research

Research and first site for a Verasic dictionary of interface design terms.

**Stage:** pilot. Three entries are researched and checked, and the first site is built. It waits for Ped's feedback.

**Direction, decided by Ped on 31 December 2026:** the main product is a website used by people and AI. A skill is built around it later. All terms stay in; the 20 suggested cuts are parked in `data/parked.txt`, not deleted. Suggested by us and not yet decided: plain files first, an MCP server only if chat apps need it, no CLI.

| File | What it holds |
| --- | --- |
| [map.md](map.md) | Category tree and counts (generated) |
| [terms.md](terms.md) | Every term with its aliases, priority, meaning and source (generated) |
| [review.md](review.md) | Search rounds, recommended cuts, what was left out, doubts and problems with the plan |
| [PROTOCOL.md](PROTOCOL.md) | Rules and entry format for the research agents |
| `entries/`, `checks/` | One Markdown file per researched term, and the log of its fact check |
| `web/src`, `web/build.py` | Source of the site. Styles, search and demos are written by hand |
| `web/dist` | The built site. Open `index.html` in a browser, no server needed |
| `progress.json` | Status of every term. Continue from here if the session is lost |
| `data/terms.txt`, `data/sources.txt`, `data/unsure.txt` | The files to edit |

After editing the data, run `python3 scripts/build_wave1.py`. It checks for duplicates and missing sources, and keeps the status already recorded in `progress.json`.

To rebuild the site, run `python3 web/build.py` (needs PyYAML). `--preview` also writes the whole site as one page. `node web/test_search.js` checks the search against 17 sample requests.

The full brief is the prompt Ped approved on 31 December 2026 in the project thread "Refine prompts together".

This branch is not meant to be merged. The repository root is the plugin, so merging would ship this folder to everyone who installs it.
