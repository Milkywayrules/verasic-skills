#!/usr/bin/env bash
set -euo pipefail

# Wire the deterministic verasic commit-msg hook into this repository.
# Exit codes: 0 = wired (or already wired), 3 = manual step required, 1 = error.

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "wire-hook: must run inside a git repository" >&2
  exit 1
fi
REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
HOOKS_DIR="$SKILL_ROOT/hooks"

if [[ ! -f "$HOOKS_DIR/commit-msg" ]]; then
  echo "wire-hook: hooks/commit-msg not found in skill — broken install" >&2
  exit 1
fi
chmod +x "$HOOKS_DIR/commit-msg" 2>/dev/null || true

# A plugin install lives outside the repo, in a folder that changes on every
# update. Git must not point there, so those installs get a copy in the repo.
VENDOR_DIR=".github/verasic-governance/hooks"
MARKER='# verasic-git-commits-convention — deterministic commit-msg hook'
external=true
target="$VENDOR_DIR"
if [[ "$HOOKS_DIR" == "$REPO_ROOT/"* ]]; then
  external=false
  target="${HOOKS_DIR#"$REPO_ROOT"/}"
fi

# copy_hook dest -> write or refresh our copy; never replaces a foreign hook
copy_hook() {
  local dest="$1"
  if [[ -e "$dest" ]] && ! grep -qF "$MARKER" "$dest"; then
    return 1
  fi
  mkdir -p "$(dirname "$dest")"
  if ! cmp -s "$HOOKS_DIR/commit-msg" "$dest"; then
    cp "$HOOKS_DIR/commit-msg" "$dest"
    echo "wire-hook: copied hook → $dest"
  fi
  chmod +x "$dest"
}

vendor_hook() {
  $external || return 0
  copy_hook "$VENDOR_DIR/commit-msg" || {
    echo "wire-hook: $VENDOR_DIR/commit-msg exists and is not the verasic hook — merge it by hand" >&2
    exit 3
  }
}

# Lefthook manages git hooks itself — never override it, hand the user the snippet.
lefthook_file=""
for base in lefthook .lefthook .config/lefthook; do
  for ext in yml yaml toml json jsonc; do
    [[ -z "$lefthook_file" && -f "$base.$ext" ]] && lefthook_file="$base.$ext"
  done
done

# lefthook_runs path -> true when the config names the hook outside a comment
lefthook_runs() { grep -vE '^[[:space:]]*(#|//)' "$lefthook_file" | grep -qF "$1"; }

# The config alone does nothing: git runs lefthook only after 'lefthook install'.
lefthook_done() {
  local dir
  dir="$(git config core.hooksPath 2>/dev/null || git rev-parse --git-path hooks)"
  if [[ -f "$dir/commit-msg" ]] && grep -qi lefthook "$dir/commit-msg"; then
    echo "wire-hook: lefthook already runs the verasic commit-msg hook ($lefthook_file)"
    exit 0
  fi
  echo "wire-hook: $lefthook_file names the verasic commit-msg hook, but git does not run it yet: run 'lefthook install'"
  exit 3
}
if [[ -n "$lefthook_file" ]]; then
  ! lefthook_runs 'verasic-git-commits-convention/hooks/commit-msg' || lefthook_done
  vendor_hook
  if lefthook_runs "$VENDOR_DIR/commit-msg" && [[ -f "$VENDOR_DIR/commit-msg" ]]; then lefthook_done; fi
  cat <<EOF
wire-hook: lefthook detected — add this commit-msg command to $lefthook_file (YAML shown; adapt for json/toml), then run 'lefthook install':

commit-msg:
  commands:
    verasic:
      run: bash "$target/commit-msg" {1}
EOF
  exit 3
fi

# check every scope — overriding a global/system hooksPath locally would
# silently disable whatever hook manager set it
current="$(git config core.hooksPath 2>/dev/null || true)"
if [[ -n "$current" ]]; then
  [[ "$current" == *verasic-git-commits-convention/hooks ]] || vendor_hook
  if [[ "$current" == "$target" || "$current" == "$REPO_ROOT/$target" || "$current" == "$HOOKS_DIR" ]]; then
    echo "wire-hook: already wired — core.hooksPath = $current"
    exit 0
  fi
  if [[ "$current" == *verasic-git-commits-convention/hooks ]]; then
    if [[ -f "$current/commit-msg" || -f "$REPO_ROOT/$current/commit-msg" ]]; then
      echo "wire-hook: already wired via a different install root — core.hooksPath = $current"
      exit 0
    fi
    cat <<EOF
wire-hook: core.hooksPath points at a stale verasic install ('$current' has no commit-msg)
wire-hook: re-point it — git config core.hooksPath "$target"
EOF
    exit 3
  fi
  scope="$(git config --show-scope core.hooksPath 2>/dev/null | awk '{print $1; exit}')"
  cat <<EOF
wire-hook: core.hooksPath already set to '$current' (scope: ${scope:-unknown} — husky or custom hooks?)
wire-hook: chain manually — call 'bash "$target/commit-msg" "\$1"' from that directory's commit-msg hook
EOF
  exit 3
fi

git_hooks_dir="$(git rev-parse --git-path hooks)"

# With a copy, the plain git hooks dir is enough: other hooks there keep working.
if $external; then
  if copy_hook "$git_hooks_dir/commit-msg"; then
    echo "wire-hook: commit-msg hook active — strips AI trailers, rejects style breaks"
    echo "wire-hook: note — this copy is per clone; re-run init in a new clone or after a skills update"
    exit 0
  fi
  vendor_hook
  cat <<EOF
wire-hook: $git_hooks_dir/commit-msg already exists and is not the verasic hook
wire-hook: chain manually — call 'bash "$target/commit-msg" "\$1"' from it
EOF
  exit 3
fi

# Raw hooks in the git hooks dir would be silently disabled by core.hooksPath.
existing=()
if [[ -d "$git_hooks_dir" ]]; then
  for h in "$git_hooks_dir"/*; do
    [[ -f "$h" && -x "$h" && "$h" != *.sample ]] && existing+=("$(basename "$h")")
  done
fi
if ((${#existing[@]} > 0)); then
  cat <<EOF
wire-hook: existing git hooks found (${existing[*]}) — setting core.hooksPath would disable them
wire-hook: chain manually — call 'bash "$target/commit-msg" "\$1"' from $git_hooks_dir/commit-msg
EOF
  exit 3
fi

git config core.hooksPath "$target"
echo "wire-hook: core.hooksPath → $target"
echo "wire-hook: commit-msg hook active — strips AI trailers, rejects style breaks"
echo "wire-hook: note — a relative hooksPath does not follow into 'git worktree' checkouts; re-run init inside a worktree if you commit from one"
