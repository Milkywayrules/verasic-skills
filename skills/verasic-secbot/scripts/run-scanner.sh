#!/usr/bin/env bash
set -euo pipefail

# Deterministic scanner pass for verasic-secbot.
# Usage: run-scanner.sh <scanner> -- <file1> [file2...]
#   scanner: off | opengrep | semgrep | auto
# Prints normalized findings to stdout; skip lines to stderr; exit 0 always.

usage() {
  echo "usage: run-scanner.sh <off|opengrep|semgrep|auto> -- [files...]" >&2
  exit 1
}

SCANNER="${1:-off}"
shift || usage
[[ "${1:-}" == "--" ]] || usage
shift

declare -a FILES=("$@")
TIMEOUT="${VERASIC_SCANNER_TIMEOUT:-120}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
# Own rules survive plugin updates when they live outside the skill folder.
RULES_BASE="${VERASIC_SCANNER_RULES:-$SKILL_ROOT/rules}"

skip() {
  echo "Scanner: $*" >&2
  exit 0
}

if [[ "$SCANNER" == "off" ]]; then
  skip "off (config)"
fi

if ((${#FILES[@]} == 0)); then
  skip "skipped (no changed source files)"
fi

# stock macOS has no timeout(1)
limited() {
  if command -v timeout >/dev/null 2>&1; then timeout "$TIMEOUT" "$@"; else "$@"; fi
}

run_opengrep() {
  local rules=p/default   # fetched from the registry; add your own rules for offline scans
  [[ -d "$RULES_BASE/opengrep" ]] && rules="$RULES_BASE/opengrep"
  limited opengrep scan --json --quiet -f "$rules" -- "${FILES[@]}" 2>/dev/null
}

run_semgrep() {
  limited semgrep scan --json --quiet --metrics=off --config "$RULES_BASE/semgrep" -- "${FILES[@]}" 2>/dev/null
}

# JSON on stdin -> findings on stdout. Fails on anything that is not a scan result,
# so a broken scan is never mistaken for a clean one. The program goes in through -c:
# a heredoc would take over stdin and drop the scanner output.
emit_from_json() {
  python3 -c '
import json, sys

try:
    results = json.load(sys.stdin)["results"]
except (ValueError, KeyError, TypeError):
    sys.exit(1)
for hit in results:
    rule = hit.get("check_id") or "rule"
    line = (hit.get("start") or {}).get("line") or "?"
    message = (hit.get("extra") or {}).get("message") or rule
    print("Source: Deterministic")
    print("Category:", rule)
    print("Location: %s:%s" % (hit.get("path") or "?", line))
    print("Confidence: High (9/10)")
    print("Finding:", " ".join(message.split()))
    print("---")
print("Scanner: %s ran, %d finding(s)" % (sys.argv[1], len(results)), file=sys.stderr)
' "$1"
}

# scan name -> print findings; returns 1 when the scan failed. Scanners exit
# non-zero for some partial scans, so the JSON decides, not the exit code.
scan() {
  local out
  out="$("run_$1")" || true
  printf '%s' "$out" | emit_from_json "$1"
}

have() { command -v "$1" >/dev/null 2>&1; }

command -v python3 >/dev/null 2>&1 || skip "skipped (python3 not installed)"

case "$SCANNER" in
  opengrep)
    have opengrep || skip "skipped (opengrep not installed)"
    scan opengrep || skip "skipped (opengrep failed)"
    ;;
  semgrep)
    have semgrep || skip "skipped (semgrep not installed)"
    [[ -d "$RULES_BASE/semgrep" ]] || skip "skipped (semgrep has no rules: $RULES_BASE/semgrep is missing)"
    scan semgrep || skip "skipped (semgrep failed)"
    ;;
  auto)
    if have opengrep && scan opengrep; then exit 0; fi
    if have semgrep && [[ -d "$RULES_BASE/semgrep" ]] && scan semgrep; then exit 0; fi
    have opengrep || have semgrep || skip "skipped (no opengrep or semgrep on PATH)"
    skip "skipped (auto: no scanner finished; semgrep also needs rules in $RULES_BASE/semgrep)"
    ;;
  *)
    echo "run-scanner: unknown scanner: $SCANNER" >&2
    exit 1
    ;;
esac
