#!/usr/bin/env bash
# shellcheck shell=bash
# Source-only GH var loader for bash and zsh — side-effect free except exporting
# GH_TOKEN/GH_REPO, and VERASIC_GH_ENV_* to remember which repo they came from.
# Does not change shell options or cwd; its `_verasic_*` helpers are unset on exit
# (a caller's own `_verasic_*` names would be clobbered — treat the prefix as reserved).
# Safe when the caller has set -euo pipefail active.
#   source .cursor/skills/verasic-github-cli-init/scripts/load-gh-env.sh

_verasic_extract_var() {
  local file="$1" key="$2"
  [[ -f "$file" ]] || return 1

  local line value
  while IFS= read -r line || [[ -n "$line" ]]; do
    [[ "$line" =~ ^[[:space:]]*# ]] && continue
    # tolerate leading whitespace and an `export ` prefix (direnv accepts both)
    line="${line#"${line%%[![:space:]]*}"}"
    [[ "$line" == export[[:space:]]* ]] && line="${line#export}" && line="${line#"${line%%[![:space:]]*}"}"
    [[ "$line" == "${key}="* ]] || continue
    value="${line#*=}"
    value="${value#"${value%%[![:space:]]*}"}"
    value="${value%"${value##*[![:space:]]}"}"
    case "$value" in
      \"*\") value="${value#?}"; value="${value%?}" ;;
      \'*\') value="${value#?}"; value="${value%?}" ;;
    esac
    printf '%s' "$value"
    return 0
  done < "$file"
  return 1
}

_verasic_load_key() {
  local key="$1"
  local current=""
  eval "current=\"\${$key-}\""   # works in bash and zsh; key is one of our two literals
  [[ -n "$current" ]] && return 0

  local value=""
  value="$(_verasic_extract_var "$_verasic_agent_file" "$key" 2>/dev/null || true)"
  if [[ -z "$value" ]]; then
    value="$(_verasic_extract_var "$_verasic_env_file" "$key" 2>/dev/null || true)"
  fi
  [[ -n "$value" ]] || return 1
  printf -v "$key" '%s' "$value"
  export "$key"
  VERASIC_GH_ENV_KEYS="${VERASIC_GH_ENV_KEYS:-}$key "
}

_verasic_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
_verasic_agent_file="$_verasic_root/.github-agent.local"
_verasic_env_file="$_verasic_root/.env.local"

# Values this loader took from another repo must not follow the shell into this one.
# Values set outside the loader (CI, your shell profile) still win.
if [[ -n "${VERASIC_GH_ENV_ROOT:-}" && "$VERASIC_GH_ENV_ROOT" != "$_verasic_root" ]]; then
  case "${VERASIC_GH_ENV_KEYS:-}" in *GH_TOKEN*) unset GH_TOKEN ;; esac
  case "${VERASIC_GH_ENV_KEYS:-}" in *GH_REPO*) unset GH_REPO ;; esac
  VERASIC_GH_ENV_KEYS=""
fi

_verasic_load_key GH_TOKEN || true
_verasic_load_key GH_REPO || true
export VERASIC_GH_ENV_ROOT="$_verasic_root" VERASIC_GH_ENV_KEYS="${VERASIC_GH_ENV_KEYS:-}"

unset -f _verasic_extract_var _verasic_load_key
unset _verasic_root _verasic_agent_file _verasic_env_file
