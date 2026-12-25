#!/usr/bin/env bash
set -euo pipefail

# Structural regression for verasic-improve-and-extract. No AI harness required.

SKILL_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INSTALL_ROOT="$(cd "$SKILL_ROOT/../.." && pwd)"
SKILL="$SKILL_ROOT/SKILL.md"

pass=0
fail=0

ok()  { echo "PASS: $1"; pass=$((pass + 1)); }
bad() { echo "FAIL: $1"; fail=$((fail + 1)); }

has() {
  local text="$1" name="$2"
  if grep -qF -- "$text" "$SKILL"; then ok "$name"; else bad "$name"; fi
}

if grep -qx 'name: verasic-improve-and-extract' "$SKILL"; then ok 'name frontmatter'; else bad 'name frontmatter'; fi
# agents may start this skill on purpose; the confirm step below is what makes that safe
if grep -q '^disable-model-invocation:' "$SKILL"; then bad 'agents may start the skill'; else ok 'agents may start the skill'; fi
has 'Inspect nothing and start no subagents until they agree' 'agent-started run waits for a go-ahead'
has 'it does not approve any changes' 'go-ahead is not approval'
has 'nothing until the user approves' 'no changes before approval'
has 'hard cap on the total for the whole run' 'subagent cap covers the whole run'
has 'Do not search the home folder' 'scope stays inside the project'
has '| AI agent setup |' 'scope covers the agent setup'
has '**Extract from**' 'scope names extraction sources'
has 'Never copy secrets' 'secrets rule'
has 'approves every item without a **risk** line' 'general approval leaves out risky items'
has "the user's latest explicit decision wins" 'conflicting sources have a tie-breaker'
has 'Those items are not approved until the user answers' 'open questions hold back dependent items'
has 'can be recovered through git or a backup' 'recovery check before deleting'
has 'Never put the check and the delete in the same command or script' 'recovery check is read before deleting'
has 'search for every old name and path' 'old names are searched after changes'
has 'not a commit, push, or publish' 'approval does not cover publishing'
has 'verasic-skills:verasic-readonly-worker' 'claude code inspection uses the read-only worker'
has '## Orchestration (Cursor)' 'cursor section'

for h in 'Phase 1: analyze' 'Phase 2: ask if blocked' 'Phase 3: propose' 'Phase 4: execute'; do
  has "## $h" "section: $h"
done

hash_tmp="$(mktemp)"
trap 'rm -f "$hash_tmp"' EXIT
while IFS= read -r line || [[ -n "$line" ]]; do
  stripped="${line%%#*}"
  stripped="${stripped//[[:space:]]/}"
  [[ -z "$stripped" || "$stripped" == "integrity.sha256" ]] && continue
  (cd "$SKILL_ROOT" && sha256sum "$stripped") >> "$hash_tmp"
done < "$SKILL_ROOT/integrity.txt"
if cmp -s "$hash_tmp" "$SKILL_ROOT/integrity.sha256"; then ok 'integrity.sha256 current'; else bad 'integrity.sha256 current'; fi

if [[ -f "$INSTALL_ROOT/versions.lock" && -d "$INSTALL_ROOT/skills/verasic-init" ]]; then
  if grep -q '^verasic-improve-and-extract|' "$INSTALL_ROOT/skills/verasic-init/manifest.txt"; then ok 'manifest entry'; else bad 'manifest entry'; fi
else
  ok 'manifest check skipped (installed layout)'
fi

echo "---"
echo "regression: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
