---
name: verasic-improve-and-extract
description: Improve what a project already has, including its AI agent setup, and extract reusable lessons into skills, agents, rules, hooks, and more. Ranked proposal first, changes only after approval. Use when the user asks to sync, align, clean up, or improve the whole project or agent setup, or to extract what we learned into reusable assets. Not for a single fix, refactor, or code review.
argument-hint: "[max subagents] [focus]"
allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/**)
---

Security: see upstream [SECURITY.md](https://github.com/Milkywayrules/verasic-skills/blob/main/SECURITY.md) for trust model.

# Verasic Improve and Extract

Based on everything we have been through, worked on, and learned so far, do two things:

- **Improve** what we already have: sync, align, revisit, reconsider, rethink, adjust, upgrade, refactor, rename, move, or remove, wherever that makes it better.
- **Extract** what is worth reusing, into an existing asset or a new one.

Propose first. **Create, change, move, or delete nothing until the user approves.**

## Invoke

```text
/verasic-improve-and-extract [max subagents] [focus]
```

| Input | Meaning |
| --- | --- |
| *(empty)* | Everything in scope, with as many subagents as the work needs |
| `2` or `max 2 subagents` | At most 2 subagents in total, across all phases |
| `0` or `no subagents` | Do all the work yourself |
| any other text, e.g. `docs only` or `agent setup only` | Limit the scope to that focus |

If the user did not type the slash command and you loaded this skill yourself, confirm before anything else. Take the focus and cap from their message without widening it, then reply with **only** the scope you would cover, the number of subagents you expect to use, and a request for a go-ahead. Stop and wait. Inspect nothing and start no subagents until they agree. That go-ahead starts the analysis; it does not approve any changes.

## Scope

Both halves cover the project **and** its AI agent setup:

| | Project | AI agent setup |
| --- | --- | --- |
| **Improve** | docs, code, naming, artifacts, files, folders, references, Mermaid diagrams | instruction files (`AGENTS.md`, `CLAUDE.md`), rules, skills, agents, hooks, commands, plugins, MCP and permission settings, prompts |
| **Extract from** | code, docs, scripts, and history: patterns, conventions, and steps people repeat | this conversation: corrections, decisions, and workflows; and the setup itself, e.g. a step that several skills repeat |

The table is not a limit. Include anything relevant the user did not think of, within these boundaries:

- **Stay inside** this project, its own agent setup, and anything we made or changed in this conversation. Do not search the home folder, other projects, or old transcripts unless the user asks.
- **Edit the source, not a copy.** Installed or generated copies, such as plugin caches, get overwritten. If the source is out of reach, say where the change belongs.
- **Never copy secrets** into a proposal, a subagent prompt, or an extracted asset. Name the file and the kind of secret instead.

## Subagents

Use a large swarm for the heavy work: inspecting assets, gathering evidence, applying approved changes, and checking results.

- With no limit given, use as many as the work needs. Do not hold back when more would help.
- A given number is a hard cap on the total for the whole run, not per phase or at one time. Subagents of subagents count too.
- Run independent work in parallel. Never let two subagents edit the same file at the same time.
- They may not see this conversation. Give each one the history it needs, a clear scope, and the no-changes-before-approval rule.
- Check their findings yourself. The recommendations and the ranking are your job.
- If the host has no subagents, do the work yourself.

## Phase 1: analyze

Review the history and inspect the current state. Look for:

- anything inconsistent, outdated, duplicated, broken, misplaced, badly named, or no longer needed
- agent instructions that conflict, repeat each other, never load, or no longer match the project
- decisions and lessons that existing assets do not reflect yet
- workflows, knowledge, preferences, and pitfalls worth reusing
- past decisions that no longer make sense; challenge them, and explain why

When sources conflict, the user's latest explicit decision wins. Code shows what happens now, not necessarily what was intended. If it is still unclear which one is current, ask as described in Phase 2.

If there is too much for one pass, start with what matters most and list what remains.

## Phase 2: ask if blocked

Do not ask what you can find out yourself. For the rest:

- **The answer affects most of the proposal:** reply with **only** numbered questions, then stop and wait. No partial recommendations.
- **The answer affects only some items:** go on to Phase 3. Put the question under `## need from you` and name the items that depend on it. Those items are not approved until the user answers, even after a general "go ahead".

## Phase 3: propose

Reply with:

```markdown
## verdict
<is there anything worth doing, and how much>

## recommendations
### 1. <title>
- **type:** improve | extract
- **target:** <affected files or assets, or the new asset>
- **action:** <exactly what will change>
- **evidence:** <file and line, or the moment in our work>
- **why:** <why it is worth doing, and why it ranks here>
- **risk:** <what would be lost or hard to undo>

## not covered
- <what you could not access, check, or finish>

## need from you
<which numbers to approve, plus any other decision>
```

- Add **risk** only to items that delete something or are hard to undo. Omit it everywhere else.
- One list for both types, ranked from most to least recommended.
- For an extraction, prefer updating an existing asset. Otherwise pick the best form and say why:

| Form | Fits |
| --- | --- |
| skill | a repeatable workflow or know-how, loaded when relevant |
| agent | a specialized role that needs its own context or limited tools |
| rule | a standing instruction that always applies within its scope |
| hook | an action that must run on an event, without relying on the model's memory |
| plugin | several of these that belong together and get installed as one |
| protocol | a shared procedure that several skills or agents follow |
| other | anything else; name it |

- Omit `## not covered` when empty.
- If nothing is worth doing, give only the verdict and, if needed, `## not covered`. Then stop.

## Phase 4: execute

Once the user approves:

1. Apply only the approved items. A general "go ahead" approves every item without a **risk** line. An item with one needs its own yes, by number or by name; list any you held back under `## skipped`.
2. Before you delete or overwrite anything, confirm that its current content can be recovered through git or a backup. Git cannot recover untracked files or uncommitted changes.
   - Check again now, even if the proposal said it was safe. Files may have changed since.
   - Run the check on its own and read the result before you delete. Never put the check and the delete in the same command or script.
   - If it cannot be recovered, leave it alone and ask.
3. Update every reference affected by a rename, move, or removal.
4. Verify: search for every old name and path, check that links resolve, and run the project's own checks where they exist.
5. Reply with `## changed`, `## verified` (what you ran and the result), `## skipped`, and `## failed or unverified`. Omit empty sections.

If you find something new along the way, propose it. Do not add it to the approved work.

If code changed, add one line that suggests `/verasic-bugbot` before commit. Never auto-chain.

## Orchestration (Claude Code)

In Claude Code, follow this section and skip `## Orchestration (Cursor)`.

- **Before approval:** launch `verasic-skills:verasic-readonly-worker` agents for inspection; they cannot edit files. Put independent ones in the same message with `run_in_background: false`. They have no shell, so run commands such as `git log` or the test suite yourself and pass on what they need. If that agent type does not exist, use `general-purpose` and say "Inspect only; change nothing."
- **After approval:** use `general-purpose` agents to apply and check changes. In plan mode, ask the user to leave it first.

## Orchestration (Cursor)

- **Before approval:** launch readonly Task subagents for inspection, independent ones in parallel.
- **After approval:** use Task subagents that can write. In Ask mode, stop after the proposal and ask the user to switch to Agent mode.

## Subagent task prompt (inspection)

```text
Inspect only. Change nothing.

Scope: <files, folders, or assets this worker covers>
Look for: <the Phase 1 list, plus anything specific to this scope>
What we did and decided: <the history this worker needs>

For each finding return: what is wrong or worth reusing, the evidence (file and line, quoted), and a suggested action. Say what you could not check. If the scope is fine as it is, say so.
```

## Hard rules

- Be honest. Leave alone what is already good, and never pad the list. If there is a lot, cover all of it.
- Base every recommendation on evidence. Never invent events, problems, or lessons.
- If the conversation is new, summarized, or cut off, say so and rely on what you can inspect.
- Follow the project's own rules. Approval covers the listed changes, not a commit, push, or publish, unless the item says so.
