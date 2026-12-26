---
name: verasic-bugbot
description: Find real bugs in the current git changes. Reads the diff and the code around it, checks each suspicion, and reports only defects with a concrete failure. Use whenever the user asks to check, review or find bugs in their changes, diff, branch or PR ("check my changes for bugs", "review my diff", "bugbot review"), instead of reviewing by hand.
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

Security: see `references/scanner-notes.md` and upstream [SECURITY.md](https://github.com/Milkywayrules/verasic-skills/blob/main/SECURITY.md) for expected scanner signals and trust model.

# Verasic Bugbot — Local Review Orchestration

## Workflow

1. Determine scope from the user's message: branch changes (default) or uncommitted changes. A narrower user request (e.g. "only the API layer") filters which findings to report — the diff scope stays one of the two above.
2. In Cursor and Claude Code: launch the `verasic-bugbot-reviewer` subagent (see the orchestration section for your host) with the repository path and scope, in the foreground, then relay its report unchanged **except** strip harness paths, skill/rule names, protocol dumps, and internal config per `verasic-agent-disclosure`.
3. After relay: if the diff touches auth, crypto, webhooks, or user-input validation, add one cross-tip line to `/verasic-secbot` for STRIDE depth. Never auto-chain.
4. In any agent without subagents: read `references/review-protocol.md` and execute the review yourself in this conversation, following it exactly.

## Orchestration (Claude Code)

In Claude Code, follow this section and skip `## Orchestration (Cursor)`. When a file of this skill names `.cursor/skills/<name>/` or `.agents/skills/<name>/`, use `${CLAUDE_SKILL_DIR}/../<name>/`.

Launch the `verasic-skills:verasic-bugbot-reviewer` agent with `run_in_background: false` and this prompt:

```text
Full Repository Path: <current workspace root>
Diff: branch changes (use 'uncommitted changes' if I said so in my message)
Follow your system prompt fully: read full files, trace callers, apply every checklist, filter aggressively, and report in your standard output format.
```

If that agent type does not exist, launch a `general-purpose` agent instead and add: "Read `${CLAUDE_SKILL_DIR}/references/review-protocol.md` first and follow it exactly. Report only; change nothing."

Then relay the report as steps 2 and 3 of the workflow above say.

## Orchestration (Cursor)

Run a Bugbot-like review of local changes.

Launch the `verasic-bugbot-reviewer` subagent with this prompt:

```text
Full Repository Path: <current workspace root>
Diff: branch changes (use 'uncommitted changes' if I said so in my message)
Follow your system prompt fully: read full files, trace callers, apply the checklists in .cursor/skills/verasic-bugbot/checklists/ (or .agents/skills/verasic-bugbot/checklists/ for cursor-hybrid installs), filter aggressively, and report in your standard output format.
```

After the subagent returns, relay its findings verbatim — do not soften severities or drop issues. If it found zero issues, say so plainly.

Bugbot-only — use `/verasic-secbot` for STRIDE security depth.

After the summary, if the diff touches auth, crypto, webhooks, or user-input validation, add ONE line: `Tip: auth/crypto/webhook/input changes — run /verasic-secbot for STRIDE depth.`

## Source of truth

The full review protocol (diff scope, process, filtering, output format) lives in `references/review-protocol.md`. The Cursor subagent is a thin pointer to it; never duplicate the protocol elsewhere.

## Checklists (used by the protocol)

Modular checklists live in `checklists/`:

- `checklists/correctness.md` — logic, edge cases, contracts, concurrency
- `checklists/security.md` — injection, secrets, authz, unsafe deserialization
- `checklists/performance.md` — N+1, unbounded growth, blocking calls
- `checklists/infra.md` — Docker/compose/CI/proxy: exposed ports, secrets, data loss

Add project-specific checklists as new files here; the protocol applies every `.md` file in `checklists/`.

## Hard rules

- Never review without reading full files — hunks lie.
- Never report style/nitpicks. Real bugs only.
- Zero findings is a valid result; report it confidently.
