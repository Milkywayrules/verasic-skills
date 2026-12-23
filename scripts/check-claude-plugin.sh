#!/usr/bin/env bash
set -euo pipefail

# Claude Code plugin gate: manifests, agents, rules and hook agree with the skills.
# Manifest schema and frontmatter are checked by `claude plugin validate` in CI.

REPO_ROOT="${VERASIC_REPO_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
PLUGIN_JSON="$REPO_ROOT/.claude-plugin/plugin.json"
AGENTS_DIR="$REPO_ROOT/claude/agents"
RULES_DIR="$REPO_ROOT/claude/rules"
SKILLS_DIR="$REPO_ROOT/skills"

pass=0
fail=0
ok()  { echo "PASS: $1"; pass=$((pass + 1)); }
bad() { echo "FAIL: $1"; fail=$((fail + 1)); }
check() { local name="$1"; shift; if "$@"; then ok "$name"; else bad "$name"; fi; }

echo "== check-claude-plugin =="
echo "repo: $REPO_ROOT"
echo

check 'plugin.json exists' test -f "$PLUGIN_JSON"
check 'marketplace.json exists' test -f "$REPO_ROOT/.claude-plugin/marketplace.json"
check 'hooks/hooks.json exists' test -f "$REPO_ROOT/hooks/hooks.json"
# claude.ai and Cowork refuse a plugin with a top-level bin/
check 'no top-level bin/' test ! -e "$REPO_ROOT/bin"

# --- agents: files on disk == files in plugin.json ---
listed="$(grep -oE '\./claude/agents/[A-Za-z0-9-]+\.md' "$PLUGIN_JSON" | sed 's|.*/||' | sort)"
actual="$(find "$AGENTS_DIR" -type f | sed 's|.*/||' | sort)"
check 'plugin.json lists every file in claude/agents/' test "$listed" = "$actual"

for file in "$AGENTS_DIR"/*.md; do
  name="$(basename "$file" .md)"
  check "$name: frontmatter name matches file" grep -qx "name: $name" "$file"
  case "$name" in
    verasic-github-governor) continue ;;
  esac
  tools="$(grep -m1 '^tools:' "$file" || true)"
  check "$name: has a tools list without Edit or Agent" \
    bash -c '[[ -n "$1" && ! "$1" =~ (Edit|Agent) ]]' _ "$tools"
done

# --- Cursor UX has a Claude counterpart ---
for file in "$REPO_ROOT"/cursor/agents/*.md; do
  check "claude/agents has $(basename "$file")" test -f "$AGENTS_DIR/$(basename "$file")"
done
for file in "$REPO_ROOT"/cursor/rules/*.mdc; do
  name="$(basename "$file" .mdc)"
  # written from the skill asset by wire-rule.sh --host claude
  [[ "$name" == verasic-agent-disclosure ]] && continue
  check "claude/rules has $name.md" test -f "$RULES_DIR/$name.md"
done
for file in "$RULES_DIR"/*.md; do
  check "$(basename "$file"): no Cursor frontmatter or paths" \
    bash -c '! grep -qE "^alwaysApply|\.cursor/|\.agents/" "$1"' _ "$file"
done

# --- every skill tells Claude Code what to do ---
for file in "$SKILLS_DIR"/*/SKILL.md; do
  check "$(basename "$(dirname "$file")"): SKILL.md has a Claude Code section" \
    grep -qE '^## (Orchestration \(Claude Code\)|Claude Code)$' "$file"
  # without this, Claude Code asks before every read of the skill's own files
  check "$(basename "$(dirname "$file")"): may read the plugin's own files" \
    grep -qxF 'allowed-tools: Read(/${CLAUDE_PLUGIN_ROOT}/**)' "$file"
done

# --- agent names used in skills and rules exist ---
while read -r name; do
  [[ -n "$name" ]] || continue
  check "verasic-skills:$name resolves" bash -c 'test -f "$1/$3.md" || test -d "$2/$3"' _ "$AGENTS_DIR" "$SKILLS_DIR" "$name"
done < <(grep -rhoE 'verasic-skills:verasic-[a-z-]+' "$SKILLS_DIR" "$REPO_ROOT/claude" --include='*.md' | sed 's/^verasic-skills://' | sort -u)

# --- paths behind ${CLAUDE_*} and $VERASIC_SKILLS_ROOT exist (also inside code blocks) ---
paths_ok=true
path_count=0
while IFS=: read -r file ref; do
  ref="${ref%.}"
  case "$ref" in
    '${CLAUDE_PLUGIN_ROOT}/'*) target="$REPO_ROOT/${ref#*\}/}" ;;
    '$VERASIC_SKILLS_ROOT/'*) target="$SKILLS_DIR/${ref#*/}" ;;
    '${CLAUDE_SKILL_DIR}/'*)
      skill="${file#"$SKILLS_DIR"/}"
      target="$SKILLS_DIR/${skill%%/*}/${ref#*\}/}"
      ;;
  esac
  path_count=$((path_count + 1))
  [[ -e "$target" ]] || { bad "${file#"$REPO_ROOT"/}: missing $ref"; paths_ok=false; }
done < <(grep -roE '(\$\{CLAUDE_(SKILL_DIR|PLUGIN_ROOT)\}|\$VERASIC_SKILLS_ROOT)/[A-Za-z0-9_./-]+' "$SKILLS_DIR" "$REPO_ROOT/claude" "$REPO_ROOT/hooks" --include='*.md' --include='*.json')
$paths_ok && ok "all $path_count plugin paths resolve"

# --- SessionStart hook ---
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
spaced="$TMP/plug in"
mkdir -p "$spaced/hooks" "$spaced/skills"
cp "$REPO_ROOT/hooks/session-env.sh" "$spaced/hooks/"
out="$(CLAUDE_ENV_FILE="$TMP/env" bash "$spaced/hooks/session-env.sh")"
check 'session hook prints nothing' test -z "$out"
got="$(source "$TMP/env" && printf '%s' "$VERASIC_SKILLS_ROOT")"
check 'session hook exports the skills folder (path with a space)' test "$got" = "$(cd "$spaced/skills" && pwd)"
check 'session hook is a no-op without CLAUDE_ENV_FILE' env -u CLAUDE_ENV_FILE bash "$spaced/hooks/session-env.sh"

echo "---"
echo "check-claude-plugin: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
