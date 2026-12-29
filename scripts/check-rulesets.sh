#!/usr/bin/env bash
set -euo pipefail

# The ruleset files and the required check must fit together. If the `ci` job is renamed or
# gets a path filter while main requires it, no PR can merge any more.

REPO_ROOT="${VERASIC_REPO_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
CI="$REPO_ROOT/.github/workflows/ci.yml"
MAIN="$REPO_ROOT/.github/rulesets/protect-main.json"
TAGS="$REPO_ROOT/.github/rulesets/protect-release-tags.json"

pass=0
fail=0
check() { local name="$1"; shift; if "$@" >/dev/null 2>&1; then echo "PASS: $name"; pass=$((pass + 1)); else echo "FAIL: $name"; fail=$((fail + 1)); fi; }
query() { node -e 'const r = JSON.parse(require("fs").readFileSync(process.argv[1])); const rule = t => r.rules.find(x => x.type === t); process.exit(eval(process.argv[2]) ? 0 : 1)' "$1" "$2"; }

check 'ci.yml has the job ci' grep -qx '  ci:' "$CI"
check 'ci.yml runs on every pull request' bash -c 'grep -q "^  pull_request:" "$1" && ! grep -qE "^ +paths(-ignore)?:" "$1"' _ "$CI"
check 'ci.yml runs the full gate' grep -qF 'bash scripts/test-all.sh' "$CI"
check 'no other workflow has a job named ci' bash -c '[[ "$(grep -lx "  ci:" "$1"/*.yml | wc -l)" -eq 1 ]]' _ "$(dirname "$CI")"
check 'main: active, no bypass' query "$MAIN" 'r.target === "branch" && r.enforcement === "active" && r.bypass_actors.length === 0'
check 'main: requires a pull request, ci, and blocks deletion and force-push' query "$MAIN" 'rule("pull_request") && rule("deletion") && rule("non_fast_forward") && rule("required_status_checks").parameters.required_status_checks.map(c => c.context).join() === "ci"'
check 'tags: active, no bypass, never changed or deleted' query "$TAGS" 'r.target === "tag" && r.enforcement === "active" && r.bypass_actors.length === 0 && rule("deletion") && rule("update")'
check 'tags: the workflow may still create them' query "$TAGS" '!rule("creation")'

echo "---"
echo "check-rulesets: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
