#!/usr/bin/env bash
# Claude Code SessionStart hook. The plugin folder changes on every update, so
# rules committed to a repo cannot name it; they use $VERASIC_SKILLS_ROOT instead.
# Adds no text to the conversation.
set -euo pipefail

[[ -n "${CLAUDE_ENV_FILE:-}" ]] || exit 0
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../skills" && pwd)"
printf 'export VERASIC_SKILLS_ROOT=%q\n' "$root" >>"$CLAUDE_ENV_FILE"
