#!/usr/bin/env bash
set -euo pipefail

# Copy verasic-agent-disclosure rule into this repository.
#   wire-rule.sh                 .cursor/rules/verasic-agent-disclosure.mdc
#   wire-rule.sh --host claude   .claude/rules/verasic-agent-disclosure.md
# VERASIC_HOST sets the default host; verasic-init exports it for the claude profile.
# Exit codes: 0 = wired (or already wired), 1 = error, 2 = bad argument

HOST="${VERASIC_HOST:-cursor}"
while (($#)); do
  case "$1" in
    --host) HOST="${2:-}"; shift; (($#)) && shift ;;
    --host=*) HOST="${1#*=}"; shift ;;
    *) echo "wire-rule: unknown argument: $1" >&2; exit 2 ;;
  esac
done
case "$HOST" in
  cursor|claude) ;;
  *) echo "wire-rule: --host must be cursor or claude" >&2; exit 2 ;;
esac

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "wire-rule: must run inside a git repository" >&2
  exit 1
fi
REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SOURCE="$SKILL_ROOT/assets/verasic-agent-disclosure.mdc"
TARGET="$REPO_ROOT/.cursor/rules/verasic-agent-disclosure.mdc"
LEGACY="$REPO_ROOT/.cursor/rules/no-expose-agent-internals.mdc"

if [[ ! -f "$SOURCE" ]]; then
  echo "wire-rule: assets/verasic-agent-disclosure.mdc not found — broken install" >&2
  exit 1
fi

if [[ "$HOST" == claude ]]; then
  # Claude Code loads .claude/rules/*.md without Cursor's frontmatter
  TARGET="$REPO_ROOT/.claude/rules/verasic-agent-disclosure.md"
  body="$(awk 'NR == 1 && $0 == "---" { fm = 1; next } fm && $0 == "---" { fm = 0; next } !fm && (seen || NF) { seen = 1; print }' "$SOURCE")"
  if [[ -z "$body" ]]; then
    echo "wire-rule: could not read the policy from $SOURCE" >&2
    exit 1
  fi
  mkdir -p "$REPO_ROOT/.claude/rules"
  if [[ -f "$TARGET" && "$(cat "$TARGET")" == "$body" ]]; then
    echo "wire-rule: already wired — $TARGET matches skill asset"
  else
    printf '%s\n' "$body" > "$TARGET"
    echo "wire-rule: wrote → $TARGET"
  fi
  exit 0
fi

mkdir -p "$REPO_ROOT/.cursor/rules"

if [[ -f "$TARGET" ]] && cmp -s "$SOURCE" "$TARGET"; then
  echo "wire-rule: already wired — $TARGET matches skill asset"
else
  cp "$SOURCE" "$TARGET"
  echo "wire-rule: copied → $TARGET"
fi

if [[ -f "$LEGACY" ]]; then
  rm "$LEGACY"
  echo "wire-rule: removed legacy no-expose-agent-internals.mdc (migrate to verasic-agent-disclosure)"
fi

exit 0
