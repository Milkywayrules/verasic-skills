# AGENTS — editing verasic-skills

Guidance for AI agents and maintainers working in this repository.

## Skills-first Cursor UX (v0.2.0+)

- **Orchestration lives in `skills/*/SKILL.md`** — slash entries come from skill folder names, not `cursor/commands/`.
- **`cursor/` ships subagents and rules only** — 4 agents + 4 rules; see [references/verasic-cursor-map.md](references/verasic-cursor-map.md).
- **Canonical slash map:** [references/verasic-cursor-map.md](references/verasic-cursor-map.md) — do not duplicate the table in README or skill docs; link it.
- Skills that change something or cost a lot set `disable-model-invocation: true` in SKILL frontmatter. The report-only ones (`verasic-bugbot`, `verasic-secbot`, `verasic-git-commits-audit`) and the rule-driven `verasic-git-commits-convention` do not, so a plain request such as "check my diff for bugs" starts them. `verasic-improve-and-extract` and `verasic-deep-research` do not either: agents may start them, but they must ask the user first (a go-ahead, or the fields a research run needs).

## Claude Code plugin

- The repo root is the plugin: `.claude-plugin/`, `hooks/`, `claude/agents/`, `claude/rules/`, `skills/`. Never add a top-level `bin/`: claude.ai refuses plugins that have one.
- `cursor/` and `claude/` are thin pointers to the same protocols. Change one, check the other.
- Each SKILL.md has a Claude Code section that uses `${CLAUDE_SKILL_DIR}`. Rules cannot use it; they use `$VERASIC_SKILLS_ROOT`, set by `hooks/session-env.sh`.
- Every SKILL.md keeps `allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/**)`. Without it Claude Code asks for permission before each read of the skill's own files, also in the subagents it launches. A `..` in that rule breaks it.
- Never point git at a file in the plugin folder: it changes on every update. Copy it into the repo.
- Try local changes with `claude --plugin-dir .`; gates: `bash scripts/check-claude-plugin.sh` and `claude plugin validate .`.

## Namespace (manifest skills)

| Skill folder | Role |
| --- | --- |
| `verasic-github-cli-init` | GitHub CLI auth bootstrap |
| `verasic-github-governance` | CI, hooks, doctor, governance spec |
| `verasic-github-governance-init` | Plan-first governance factory |
| `verasic-git-commits-convention` | Commit message spec + hook |
| `verasic-git-commits-audit` | Pre-push history audit |
| `verasic-agent-disclosure` | Disclosure policy + red-team |
| `verasic-bugbot` | Local bug-style code review |
| `verasic-secbot` | STRIDE security review |
| `verasic-fusion` | Multi-model fusion |
| `verasic-deep-research` | Ledger-backed research |
| `verasic-improve-and-extract` | Improve project and agent setup, extract reusable assets |
| `verasic-init` | Repo wiring orchestrator |

**Removed in v0.2.0:** `verasic-config` (no repo config skill; secbot uses inlined defaults). Centralized config may return as package-oriented tooling — **TBD, not built today** — see [references/cursor-skills-ux.md](references/cursor-skills-ux.md).

## Before you ship changes

1. Run regressions for touched skills: `bash skills/<name>/scripts/test-regression.sh`
2. Refresh integrity after `VERSION` or `integrity.txt` edits: `bash scripts/refresh-integrity.sh <name>` or `--all`
3. Run repo gates: `bash scripts/test-all.sh`
4. Grep retired names (see CHANGELOG v0.2.0) — zero hits outside CHANGELOG / ADR retired lists

## Bundle releases (v0.2.4+)

Three version layers — do not conflate them:

| Layer | Location | Role |
| ----- | -------- | ---- |
| Per-skill semver | `skills/<name>/VERSION` + `versions.lock` | What changed inside that skill |
| Bundle tag | root `bundle.tag` = git tag `vX.Y.Z` | Install/release snapshot; drives generated `@vX.Y.Z` pins and the Claude Code plugin version |

**Maintainer bump (before tag):**

```bash
bash scripts/release-bump.sh vX.Y.Z   # sets bundle.tag, syncs pins, runs check-bundle-pins.sh
bash scripts/test-all.sh
```

**Merging a new `bundle.tag` to `main` publishes the release.** `verasic-release` tests it, creates the tag and GitHub Release, and installs it. Never merge a bump without the owner's approval, and never call a release done before that run is green; report its result. Do not create tags by hand.

Pin propagation only — edit root `bundle.tag`, then `bash scripts/sync-bundle-tag.sh` (or use `release-bump.sh` which runs both). Never hand-edit `@vX.Y.Z` literals in governance UX files.

**Consumer default:** floating `main` for skills install and init Cursor UX fetch. Optional frozen UX: `VERASIC_INIT_BUNDLE_TAG`. See [references/release-protocol.md](references/release-protocol.md).

## Reference docs

| Doc | Purpose |
| --- | --- |
| [references/verasic-cursor-map.md](references/verasic-cursor-map.md) | Slash → skill → subagent → rule |
| [references/verasic-naming.md](references/verasic-naming.md) | Naming grammar |
| [references/cursor-skills-ux.md](references/cursor-skills-ux.md) | Skills-first UX model |
| [references/adr/0001-cursor-ux-skills-first.md](references/adr/0001-cursor-ux-skills-first.md) | ADR: why skills-first |
| [references/cursor-custom-subagents.md](references/cursor-custom-subagents.md) | Standalone model-pinned subagents (observed) |
| [references/adr/0002-cursor-custom-subagents.md](references/adr/0002-cursor-custom-subagents.md) | ADR: standalone subagent layout |
| [references/release-protocol.md](references/release-protocol.md) | Version + tag checklist |
| [references/repo-meta.md](references/repo-meta.md) | GitHub settings for maintainers |

## Conventions

- Match existing skill structure: `SKILL.md`, `references/`, optional `scripts/`, `integrity.txt` + `integrity.sha256`.
- Register wiring in `skills/verasic-init/manifest.txt` and sync `versions.lock` entry order.
- Update `skills/verasic-init/references/skill-ux-map.txt` when cursor agents/rules change.
- Do not reintroduce `cursor/commands/` or backward-compat aliases for retired slash names.
