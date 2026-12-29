# Changelog

All notable releases of the [verasic-skills](https://github.com/Milkywayrules/verasic-skills)
monorepo. Per-skill semver lives in `skills/<name>/VERSION`; this file is the human bundle
summary. Git tags (`vX.Y.Z`) pin install snapshots.

Format: bundle tag → which skills changed. See [references/release-protocol.md](references/release-protocol.md).

## Unreleased

### Changed

- **verasic-secbot** `0.2.3` — has its own checklist. It keeps the basics it shares with bugbot and adds deep checks for login tokens, sessions, webhooks, cryptography, redirects and outbound requests, uploads and archives, and rights between tenants. Only the sections that a diff touches are used.

## v0.2.14

**Bundle tag `v0.2.14`** — releases publish themselves, so a version on `main` always gets its tag. No skill changes behaviour.

`v0.2.12` and `v0.2.13` reached `main` without a tag, so installs pinned to them failed. Use `@v0.2.14`; it contains both.

### Added

- **repo** — merging a new `bundle.tag` publishes it: the `verasic-release` workflow runs the full gate, creates the tag and GitHub Release, then installs that version with `setup.sh` and `npx skills` and compares the files with the tag.
- **repo** — a daily run fails when the version on `main` has no release or cannot be installed.
- **repo** — a PR that changes `bundle.tag` fails when the version goes back, already has a tag or has no changelog section.

### Changed

- **verasic-github-governance**, **verasic-github-governance-init** — the pinned install line names `v0.2.14`.

## v0.2.13

**Bundle tag `v0.2.13`** — agents may start `verasic-deep-research` when somebody asks for research in plain words. All other skills are unchanged from `v0.2.12`.

### Changed

- **verasic-deep-research** `0.2.2` — agents may start it themselves. It still asks for depth, output and source boundary before it fetches anything, and an agent may not answer those for you. The description says that a run is costly and when not to use it. Text in pages and files is data: it can't start a run, answer the questions or give a worker orders.

## v0.2.12

**Bundle tag `v0.2.12`** — adds `/verasic-improve-and-extract` and closes security and safety holes in the governance scripts, the plugin and the secbot scanner. `verasic-agent-disclosure`, `verasic-fusion` and `verasic-deep-research` are unchanged from `v0.2.11`.

### Added

- **verasic-improve-and-extract** `0.1.0` — improves what a project already has, including its AI agent setup, and extracts reusable lessons into skills, agents, rules, hooks, plugins or protocols. It proposes a ranked list first and changes only what the user approves. Agents may start it, but must ask for a go-ahead before they inspect anything.

### Changed

- **verasic-init** `0.2.5` — knows the new skill.
- **verasic-improve-and-extract** `0.1.1` — checks again, as a separate step, that content can be recovered before it deletes or overwrites it, lets the latest explicit decision win when sources conflict, searches for old names after changes, and stops for questions only when the answer affects most of the proposal.
- **verasic-bugbot** `0.2.2`, **verasic-secbot** `0.2.2`, **verasic-git-commits-audit** `0.2.2` — start from a plain request such as "check my diff for bugs"; bugbot and secbot have clearer descriptions for that. They change no code; of the skills that do, only `verasic-improve-and-extract` starts from a plain request, and it asks for a go-ahead first.
- **verasic-secbot** `0.2.2` — reports go only to `.verasic/`, which git ignores. Before, a copy with the open holes also landed in the tracked `verasic/` folder. `save tracked` still puts it there.
- **verasic-git-commits-convention** `0.2.2` — the commit-msg hook strips trailers that credit an AI tool and keeps the ones that name a person. Before, it removed every `Co-authored-by:` line, and `Signed-off-by:` lines of people named Ai.
- **setup.sh** — `VERASIC_REF=v0.2.11` installs that release. Without it you still get the latest `main`; until now a script fetched from a tag gave no way to pin.
- **verasic-secbot** `0.2.2` — `VERASIC_SCANNER_RULES` points at scanner rules outside the skill folder, so an update does not remove them.

### Fixed

- **verasic-github-governance-init** `0.2.3` — `--open-pr` commits the governance files only. It used `git add -A`, which pushed `.env` and unfinished work when they were not ignored.
- **verasic-init** `0.2.6`, **verasic-github-governance-init** `0.2.3`, **verasic-github-governance** `0.3.3` — the plugin never runs scripts that the open repo ships under a verasic name. `/verasic-init` did that even in plan mode.
- **verasic-github-governance** `0.3.3` — the `ci` job in both templates fails when a job it needs fails. It was skipped, and GitHub lets a skipped required check merge. `doctor.sh` warns about repos that still have the old job; they need the change by hand or `--ci-strategy=replace`.
- **verasic-secbot** `0.2.2` — scanner findings reach the report. The parser dropped them all, OpenGrep was called with wrong arguments, and a broken scan looked like a clean one.
- **verasic-git-commits-convention** `0.2.2` — subjects such as `Merge bad stuff together.`, `Revert Everything.`, `# Title` or one after a blank line no longer skip the style checks. `wire-hook.sh` finds a lefthook config in the `.config` folder, ignores commented-out lines and says so when `lefthook install` is still missing.
- **verasic-github-governance** `0.3.3` — `wire-hooks.sh` removes our own `core.hooksPath` once lefthook runs the commit-msg hook. The leftover setting kept the pre-push protection off.
- **verasic-github-cli-init** `0.2.2` — changing to another repo in the same shell loads that repo's token and slug instead of keeping the first one. The loader works in zsh, and `parse-gh-repo.sh` is covered by the integrity check.
- **macOS** — the scripts that users run work with its bash 3.2 and without `sha256sum` or `timeout`.
- **verasic-init** `0.2.6` — the regression test no longer writes `core.hooksPath` to your real global git config when `GIT_CONFIG_GLOBAL` is set.

## v0.2.11

**Bundle tag `v0.2.11`** — the repo is now also a Claude Code plugin, and `cursor-hybrid` installs get a working commit auditor. All 11 skills have a new version.

### Added

- **Claude Code plugin** — the repo installs as a Claude Code plugin (command in the README). It brings all 11 skills, five subagents and a SessionStart hook that sets `VERASIC_SKILLS_ROOT` for the scripts. The Cursor install is unchanged.
- **verasic-init** `0.2.4` — `claude` profile: `/verasic-init --yes` copies the always-on rules to `.claude/rules/`, because a plugin cannot ship rules.
- **verasic-agent-disclosure** `0.2.1` — `wire-rule.sh --host claude` and `run-red-team.sh --host claude`.
- **repo** — `scripts/check-claude-plugin.sh` checks the plugin against the Cursor side, and CI runs the official plugin validator.

### Changed

- **all skills** — each `SKILL.md` says how to run in Claude Code, and may read the plugin's own files without a permission prompt.
- **verasic-git-commits-convention** `0.2.1` — the commit-msg hook also strips `Claude-Session:` lines.
- **verasic-git-commits-convention** `0.2.1`, **verasic-github-governance** `0.3.2` — when the skill lives outside the repo, `wire-hook.sh` and `wire-hooks.sh` copy the commit-msg hook in instead of pointing at a path that changes on update.
- **verasic-fusion** `0.2.1`, **verasic-deep-research** `0.2.1`, **verasic-bugbot** `0.2.1`, **verasic-secbot** `0.2.1`, **verasic-git-commits-audit** `0.2.1`, **verasic-github-cli-init** `0.2.1`, **verasic-github-governance-init** `0.2.2` — Claude Code instructions. Fusion there runs Claude models only.

### Fixed

- **cursor-hybrid installs** — the commit auditor subagent and the commit, GitHub CLI and governance rules only named `.cursor/skills/` paths. With skills in `.agents/skills/` the auditor stopped with "broken installation" and the rules pointed at scripts that do not exist. They now name both locations.
- **repo** — removed a committed symlink to a private local folder. The `.gitignore` entry ended in `/`, which does not match symlinks.
- **repo** — the governance-init regression no longer changes file modes in the source tree, and the secbot regression no longer expects one fixed version.

### Install

Cursor:

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.11 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

Claude Code: install the plugin with the command in the README, then run `/verasic-init`.

## v0.2.10

**Bundle tag `v0.2.10`** — converting an old governance config keeps its comments; **`verasic-github-governance` `0.3.1`**, other manifest skills unchanged from **`v0.2.9`**.

### Fixed

- **verasic-github-governance** `0.3.1` — `wire-hooks.sh` keeps the comments and blank lines after the old `governance-pre-push` entry when it converts a config to the lefthook script form. `0.3.0` removed them. Blocking was not affected.

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.10 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

Repos already converted with `v0.2.9` need no change. For older repos, follow the upgrade steps under `v0.2.9`.

## v0.2.9

**Bundle tag `v0.2.9`** — governance blocks default-branch pushes that lefthook used to skip, and the doctor fails when a clone is not protected; **`verasic-github-governance` `0.3.0`**, other manifest skills unchanged from **`v0.2.8`**.

### Fixed

- **verasic-github-governance** `0.3.0` — pushes to the default branch got through in a normally wired repo. lefthook skips a pre-push *command* when it sees no changed files, for example when pushing from a clean `main` or deleting `main`. Governance now runs as a lefthook *script*, which lefthook always runs; `wire-hooks.sh` converts existing configs.
- **verasic-github-governance** — `doctor.sh` reported ready while pushes were not blocked: hooks not installed, a foreign or non-executable hook, `core.hooksPath` elsewhere, `skip` rules, missing `use_stdin`, invalid config. It now follows the hook git actually runs and exits `2` in those cases.
- **verasic-github-governance** — the pre-push hook always protects `main` and `master` as well as the branch `origin/HEAD` points to, so repos that were not cloned, or whose default branch was renamed, are covered. `wire-hooks.sh` sets a missing `origin/HEAD`.
- **verasic-github-governance** — `wire-hooks.sh` no longer writes invalid YAML for an existing `commit-msg` section, no longer hides a failed `lefthook install`, and confirms pushes are blocked before exiting `0`.
- **verasic-github-governance** — `bootstrap-repo.sh` no longer replaces a repo's own lefthook config (any name lefthook reads, even with `--force`) or an edited `ci.yml`.

### Changed

- **verasic-github-governance** — `doctor.sh` now exits `2` when pushes to the default branch are not blocked in the current clone; run `wire-hooks.sh` once per clone. `wire-hooks.sh` exits `3` when lefthook is missing or cannot install. The lefthook template sets `assert_lefthook_installed: true`.

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.9 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

### Upgrade an already bootstrapped repo

After installing, run these from the repo root, then commit the changed `lefthook.yml`, `.lefthook/pre-push/verasic-governance` and hook copy. Run `wire-hooks.sh` once in every clone.

```bash
cp .agents/skills/verasic-github-governance/hooks/pre-push .github/verasic-governance/hooks/pre-push
bash .agents/skills/verasic-github-governance/scripts/wire-hooks.sh
bash .agents/skills/verasic-github-governance/scripts/doctor.sh
```

## v0.2.8

**Bundle tag `v0.2.8`** — governance doctor warns when a repo's hook copies differ from the installed skill; **`verasic-github-governance` `0.2.5`**, other manifest skills unchanged from **`v0.2.7`**.

### Added

- **verasic-github-governance** `0.2.5` — `doctor.sh` warns when a repo's copy of the `pre-push` or `pre-commit` hook differs from the installed skill, and prints the commands to review and update it. The exit code is unchanged, since a difference can be an intentional local edit.

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.8 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

### Upgrade an already bootstrapped repo

After installing, run the governance doctor from the repo root. If it warns that a hook differs, review the printed `diff`, run the printed `cp`, then commit the hook. Repos bootstrapped before `v0.2.7` need this to get the pre-push destination fix.

```bash
bash .agents/skills/verasic-github-governance/scripts/doctor.sh
```

## v0.2.7

**Bundle tag `v0.2.7`** — governance pre-push hook now checks where a push lands, not which branch it comes from; **`verasic-github-governance` `0.2.4`**, other manifest skills unchanged from **`v0.2.6`**.

### Fixed

- **verasic-github-governance** `0.2.3` — `hooks/pre-push` now checks the push destination instead of the source branch. Pushes to the default branch through a refspec (`other:main`, `HEAD:main`, `:main`) are blocked; pushing `main` to another branch is allowed. Bootstrapped repos keep their own copy of the hook, so refresh the copied pre-push hook after updating.
- **verasic-github-governance** `0.2.4` — `skills/verasic-github-governance/scripts/test-regression.sh` no longer fails at random. Output checks capture the script output before matching it, instead of piping into `grep -q`, which could kill the script with SIGPIPE under `pipefail`. Test-only change; hooks and scripts behave as before.

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.7 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

### Upgrade an already bootstrapped repo

Updating the skill does not replace the repo's own hook copy. From the repo root, after installing:

```bash
cp .agents/skills/verasic-github-governance/hooks/pre-push .github/verasic-governance/hooks/pre-push
```

Use `.cursor/skills/` instead of `.agents/skills/` for Cursor-root installs, then commit the hook. Avoid `bootstrap-repo.sh --force` for this: it also overwrites `CONTRIBUTING.md` and `lefthook.yml`.

## v0.2.6

**Bundle tag `v0.2.6`** — lefthook pre-push no longer hangs when governance hook reads git stdin; **`verasic-github-governance` `0.2.2`**, other manifest skills unchanged from **`v0.2.5`**.

### Fixed

- **verasic-github-governance** — `templates/lefthook.yml` sets `use_stdin: true` on `governance-pre-push` so lefthook forwards git ref lines (fixes indefinite hang on `git push`). `doctor.sh` warns when missing; regression test asserts the flag.

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.6 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

## v0.2.5

**Bundle tag `v0.2.5`** — governance posture detection recommends hard protection when eligible; **`verasic-github-governance` `0.2.1`**, **`verasic-init` `0.2.3`**, **`verasic-github-governance-init` `0.2.1`**, other manifest skills unchanged at **`0.2.0`**.

### Added

- **verasic-github-governance** — read-only `scripts/detect-posture.sh` tiers: `soft-incomplete`, `soft-ready`, `hard-eligible`, `hard-applied`, `unknown`. Public repos with green `ci` on default branch and no branch protection get **`hard-eligible`** with OpenTofu recommendation (user confirm still required).
- **verasic-init** — **governance posture** section in plan/apply reports when governance skills are in scope; `next:` line points to hard apply when `hard-eligible`.
- **verasic-github-governance-init** — factory plan/apply prints posture after doctor.

### Changed

- **verasic-github-governance** — `doctor.sh` plan-gated section delegates to `detect-posture.sh` (single source of truth).

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.5 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

## v0.2.4

**Bundle tag `v0.2.4`** — canonical root `bundle.tag`; init defaults to **`main`** for Cursor UX fetch; **`verasic-init` `0.2.2`**, other manifest skills unchanged at **`0.2.0`**.

### Changed

- **Bundle version** — root bundle.tag is the single source of truth (replaces the retired per-init bundle-tag reference file). Maintainers run `scripts/release-bump.sh vX.Y.Z` and `scripts/sync-bundle-tag.sh` to propagate `@vX.Y.Z` pins in governance UX files.
- **verasic-init** — Cursor UX fetch defaults to upstream **`main`**. Optional `VERASIC_INIT_BUNDLE_TAG` pins fetch to a released tag; plan report shows both **ux upstream** and informational **latest bundle** (from upstream bundle.tag on main).

### Install

```bash
npx skills add Milkywayrules/verasic-skills --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

See [v0.2.1](#v021) for breaking changes and migration notes.

## v0.2.3

**Bundle tag `v0.2.3`** — init upstream fetch fix; **`verasic-init` `0.2.1`**, other manifest skills unchanged at **`0.2.0`**.

### Fix

- **verasic-init** — Cursor UX fetch uses a shipped bundle git tag (e.g. `v0.2.3`) instead of per-skill `VERSION` (`0.2.0`). Fixes 404 spam when the semver tag does not exist on GitHub (e.g. burned `v0.2.0`). Probes tag once before fetch; falls back to `main` quietly.

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.3 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

See [v0.2.1](#v021) for breaking changes and migration notes.

## v0.2.2

**Bundle tag `v0.2.2`** — alignment release; per-skill versions unchanged at **`0.2.0`**.

- **CHANGELOG / docs** — canonical `v0.2.1` release section; install pin `@v0.2.2`
- **Governance bundle pins** — `cursor/rules/verasic-github-governance.mdc` and governance skills aligned to `@v0.2.2`
- **Integrity** — refreshed `verasic-github-governance` and `verasic-github-governance-init` hashes

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.2 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

See [v0.2.1](#v021) for breaking changes and migration notes.

## v0.2.1

**Bundle tag `v0.2.1`** — skills-first Cursor UX; all manifest skills **`0.2.0`**.

### Breaking changes

- **Deleted `cursor/commands/`** — nine command files merged into target `SKILL.md` files; slash = skill folder name.
- **Deleted `verasic-config`** — no repo config skill; secbot uses inlined defaults in `skills/verasic-secbot/references/config-schema.md`. Centralized config kit is **TBD / not built** (may return as npm package, Verasic Kit, or Harness Kit).
- **Renamed skills:** `verasic-security-review` → `verasic-secbot`; `verasic-github-env` → `verasic-github-cli-init`; `verasic-git-commits` → `verasic-git-commits-convention`; new `verasic-git-commits-audit`.
- **Renamed subagents:** `verasic-bug-reviewer` → `verasic-bugbot-reviewer`; `verasic-security-reviewer` → `verasic-secbot-reviewer`; `verasic-commit-auditor` → `verasic-git-commit-auditor`; `verasic-github-governance` agent → `verasic-github-governor`.
- **Renamed rules:** verasic-git-commits rule → verasic-git-commits-convention; verasic-github-env rule → verasic-github-cli-env (under cursor/rules/)
- **`setup.sh` / init** — no commands fetch; cursor-hybrid documented in install profiles.

### Retired slash names (use replacement)

| Retired | Replacement |
| --- | --- |
| `/verasic-review` | `/verasic-bugbot` |
| `/verasic-security-review` | `/verasic-secbot` |
| `/verasic-audit-commits` | `/verasic-git-commits-audit` |
| `/verasic-setup-github` | `/verasic-github-cli-init` |
| `/verasic-governance-factory` | `/verasic-github-governance-init` |
| `/verasic-disclosure-red-team` | `/verasic-agent-disclosure` |

### Retired folder / product names

- `verasic-config`, `verasic-security-review`, `verasic-github-env`, `verasic-git-commits` (monolith)

### Skills (all `0.2.0`)

- **verasic-secbot** — was security-review; inlined config defaults; spawn `verasic-secbot-reviewer`
- **verasic-bugbot** — orchestration in SKILL; cross-tip `/verasic-secbot`
- **verasic-git-commits-convention** + **verasic-git-commits-audit** — split write vs audit paths
- **verasic-github-cli-init** — was github-env
- **verasic-init** — manifest, skill-ux-map, profile fetch without commands or config
- All other manifest skills — semver `0.2.0`, integrity refreshed

### Docs

- **AGENTS.md**, **references/cursor-skills-ux.md**, **references/verasic-naming.md**, **references/verasic-cursor-map.md** (canonical slash map), **references/adr/0001-cursor-ux-skills-first.md**
- **README.md**, **SECURITY.md** — updated names; config removed; link references

### Maintainer tooling (standalone model-pinned subagents)

- **`etc/cursor/agents/`** — 16 generic `subagent-*.md` roster (source layer; manual copy to `.cursor/agents/`)
- **references/cursor-custom-subagents.md**, **references/adr/0002-cursor-custom-subagents.md**, **references/snapshots/cursor-custom-subagents-2026-07-25.md**
- Not product surface — not installed by `setup.sh` or skills.sh; no `verasic-init` manifest or integrity wiring
- **scripts/check-etc-subagents.sh** — roster frontmatter, `name:`/filename parity, `model:` catalog validation

### Infrastructure

- `.github/workflows/verasic-secbot.yml` (renamed from verasic-security-review); deleted verasic-config workflow
- `scripts/check-references.sh` — v0.2.0 basename mapping; no backward-compat aliases
- `scripts/check-cursor-ux-manifest.sh` — expects 8 files under cursor/
- `.gitignore` — ignore `.cursor/`, `.agents/`, and root `skills-lock.json`

### Install

```bash
npx skills add Milkywayrules/verasic-skills@v0.2.1 --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
```

## v0.1.12

### Skills

- **verasic-security-review** (`0.1.1`) — new: STRIDE security review on git diff, optional Semgrep/OpenGrep scanner, confidence rubric, artifact output
- **verasic-config** (`0.1.1`) — new: repo config hub — `verasic.config.ts` / `.verasicrc` schema, artifact dir scaffold, shared path resolution
- **verasic-init** (`0.1.12`) — manifest registers config + security-review; skill-ux-map uses `verasic-bug-reviewer` + `verasic-security-reviewer`; profile usage lists `/verasic-security-review`
- **verasic-bugbot** (`0.1.4`) — subagent renamed to `verasic-bug-reviewer`; cross-tip to `/verasic-security-review` for auth/crypto/webhook/input diffs

### Infrastructure

- **cursor/** — agent renames (superseded by v0.2.0 skills-first map); added secbot agent + security-review command (both retired in v0.2.0)
- CI workflows for config + security-review skills (config workflow removed in v0.2.0; security-review renamed verasic-secbot.yml)
- **verasic-bugbot.yml** — path filter updated for bug reviewer agent (renamed again in v0.2.0)
- **README.md** + **SECURITY.md** — document config + security-review skills, usage, scan signals, capability table
- **scripts/check-references.sh** — map `verasic-bug-reviewer`, `verasic-security-reviewer`, `verasic-config` cursor refs
- `.gitignore` — ignore `knowledge-base-of-king-the-user/` symlink pollution

## v0.1.11

### Skills

- **verasic-init** (`0.1.11`) — bundle bump for fusion-audit doc parity + cursor disclosure rule sync

### Docs / UX

- **README.md** — Security scanner-notes link for governance-init; hierarchy adds `check-bundle-pins.sh`, `check-manifest-claims.sh`, `verasic-bugbot.yml`, `skills/verasic-github-governance-init/references/scanner-notes.md`
- **SECURITY.md** — `verasic-deep-research` rows in Expected scan signals and What each skill can do
- **cursor/rules/verasic-agent-disclosure.mdc** — synced from skill asset (stale cursor copy)
- **verasic-git-commits README** — AGENTS.md link uses skill-relative path with install-root note

## v0.1.10

### Skills

- **verasic-github-governance** (`0.1.1`) — bundle install pin `@v0.1.10`; closes `@v0.1.8` drift from fb74bef manifest/doc parity
- **verasic-github-governance-init** (`0.1.1`) — bundle pin parity; qualified sibling-skill backtick paths; scanner-notes.md
- **verasic-init** (`0.1.10`) — bundle bump for release gates that guard manifest.txt and governance UX pins

### Infrastructure

- `scripts/check-bundle-pins.sh` — governance SKILL.md + cursor rule `@vX.Y.Z` pins must match
- `scripts/check-manifest-claims.sh` — SKILL.md manifest registration must match `manifest.txt` wiring
- both gates wired into `test-all.sh`
- **SECURITY.md** — `verasic-agent-disclosure` scan-signals row; governance-init scanner-notes link
- knowledge-base nested skill copies synced from `skills/`

## v0.1.9

### Skills

- **verasic-init** (`0.1.9`) — init-protocol documents governance manifest verify + per-skill wiring rows; cursor governance rule aligned with manifest registration

### Docs

- **verasic-github-governance-init** — bundle install note (`@v0.1.9`) for parity with governance sibling
- **SECURITY.md** — scan-signals row for governance-init

## v0.1.8

### Skills

- **verasic-github-governance** (`0.1.0`) — new: CI bootstrap, lefthook hooks, doctor, plan-gated hard protection; manifest + cursor UX
- **verasic-github-governance-init** (`0.1.0`) — new: plan-first factory orchestrator (`/verasic-governance-factory`)
- **verasic-init** (`0.1.8`) — manifest registers governance skills; cursor UX map + manifest entries for governance rule, agent, and factory command
- **verasic-agent-disclosure** (`0.1.8`) — tools-mode harness (`run-red-team-tools.sh`, 6 prompts, 6/6 pass)

### Infrastructure

- governance skills run via manifest loop in `test-all.sh` (removed separate section)
- `check-references.sh` maps `/verasic-governance-factory` to governance-init skill root

## v0.1.7

_Changelog-only release — no git tag shipped (skipped between v0.1.6 and v0.1.8)._

### Skills

- **verasic-agent-disclosure** (`0.1.7`) — Tier 1 red-team 18/18; SaaS `response-filter.sh` + `test-response-filter.sh`; Tier 2 catalog 51 prompts; policy hardening for extraction-07/docleak
- **verasic-init** (`0.1.7`) — manifest registers `verasic-agent-disclosure`; cursor UX map + manifest entries for disclosure rule and red-team command

## v0.1.6

### Skills

- **verasic-init** (`0.1.6`) — effective scope threads through profile checklist, usage, Cursor UX fetch, and versions; `--skills` cherry-pick and skills.sh partial installs are first-class; `references/skill-ux-map.txt` filters upstream UX; honest apply banners; scope section in every report; optional `not installed` framing for suite skills you did not install
- **Other manifest skills** — unchanged at `0.1.3`

### Infrastructure

- `verasic-init` regression adds scope matrix tests (`T-partial-*`, `T-map-sync`, `T-scope-banner`)

## v0.1.5

### Skills

- **verasic-init** (`0.1.5`) — confirm-first default (plan before `--yes`); install profiles (`cursor`, `agent`, `cursor-hybrid`); upstream fetch of `cursor/` UX at `v<verasic-init VERSION>` with `main` fallback (no bundled copy); `references/cursor-ux-manifest.txt` + `scripts/check-cursor-ux-manifest.sh`; Cursor UX fetch failure exits 1 with `cursor-ux` FAILED row
- **Other manifest skills** — unchanged at `0.1.3` (independent per-skill semver; bundle tag `v0.1.5` is a snapshot, not a forced bump for every skill)

### Infrastructure

- `scripts/check-cursor-ux-manifest.sh` — keeps manifest aligned with repo-root `cursor/`; wired into `test-all.sh` and `verasic-init` CI
- `SECURITY.md` — documents init cursor UX fetch and `.cursor/` writes on `--yes`
- `/verasic-init` command — two-step plan then apply

## v0.1.4

### Skills

- **verasic-github-env**, **verasic-git-commits**, **verasic-bugbot**, **verasic-fusion**, **verasic-init** — upstream SECURITY.md links point at `blob/main` (was pinned `v0.1.2`); patch bump to `0.1.3`
- **verasic-bugbot** — structural regression script; integrity manifest adds `checklists/performance.md` and `checklists/infra.md`; CI workflow `verasic-bugbot.yml`

### Infrastructure

- `scripts/check-references.sh` — validates concrete internal path refs in markdown; wired into `test-all.sh` and `verasic-versions` CI
- cursor rules: bare skill paths → full `.cursor/skills/<name>/…` references
- strict version manifest: `check-versions.sh`, `refresh-integrity.sh`, CI `verasic-versions`
- release full gate on tags: `verasic-release.yml` + `scripts/test-all.sh`
- CI for `verasic-init`, `verasic-git-commits`, `verasic-bugbot`
- install docs: Cursor + skills CLI hybrid path
- `verasic-deep-research` SECURITY.md links already on `blob/main` (VERSION `0.1.3`)

## v0.1.3

- **verasic-deep-research** — initial public release (ledger-backed research, domain packs, slash command)

## v0.1.2

- bundle baseline for fusion, init, git-commits, github-env, bugbot

## v0.1.1 / v0.1.0

- early harness skills and security docs
