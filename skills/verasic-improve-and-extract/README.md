# Verasic Improve and Extract

Improves what a project already has, including its AI agent setup, and turns lessons from the work into reusable skills, agents, rules, hooks, plugins, or protocols. It proposes a ranked list first and changes only what you approve.

## Parts

| File       | Role                                                  |
| ---------- | ----------------------------------------------------- |
| `SKILL.md` | Scope, phases, approval rules, subagent orchestration |

## Usage

- `/verasic-improve-and-extract` — everything in scope, as many subagents as needed
- `/verasic-improve-and-extract 2` — at most 2 subagents in total
- `/verasic-improve-and-extract agent setup only` — limit the scope

Then approve by number, for example `do 1, 2 and 5`. A general "go ahead" leaves out items that delete something or are hard to undo; those need their own yes.

## Agent-started runs

Unlike the other workflow skills, an agent may load this one when you ask for this kind of work in plain words. It then states the scope and the expected number of subagents, and waits for your go-ahead before it inspects anything.
