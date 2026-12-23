#!/usr/bin/env bash
set -euo pipefail

SKILL_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOOK="$SKILL_ROOT/hooks/commit-msg"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0
fail=0

assert() {
  local name="$1" cmd="$2"
  if ( eval "$cmd" ); then
    echo "PASS: $name"
    pass=$((pass + 1))
  else
    echo "FAIL: $name"
    fail=$((fail + 1))
  fi
}

assert_fail() {
  local name="$1" cmd="$2"
  if ( eval "$cmd" ); then
    echo "FAIL (expected error): $name"
    fail=$((fail + 1))
  else
    echo "PASS: $name"
    pass=$((pass + 1))
  fi
}

run_hook() {
  local msgfile="$1"
  bash "$HOOK" "$msgfile" 2>"$msgfile.stderr" || return $?
  return 0
}

run_hook_expect_fail() {
  local msgfile="$1"
  if bash "$HOOK" "$msgfile" 2>"$msgfile.stderr"; then
    return 0
  fi
  return 1
}

msgfile="$TMP/valid.msg"
printf '%s\n' 'feat: add widget loader' '' 'loads widgets on startup.' > "$msgfile"
assert "valid subject passes" "run_hook '$msgfile'"

msgfile="$TMP/bad-type.msg"
printf '%s\n' 'feature: add widget' > "$msgfile"
assert_fail "invalid type rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/uppercase.msg"
printf '%s\n' 'feat: Add widget loader' > "$msgfile"
assert_fail "uppercase first word rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/period.msg"
printf '%s\n' 'feat: add widget loader.' > "$msgfile"
assert_fail "trailing period rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/no-blank.msg"
printf '%s\n' 'feat: add widget loader' 'missing blank line before body.' > "$msgfile"
assert_fail "no blank line before body rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/docker.msg"
printf '%s\n' 'feat: Docker support' > "$msgfile"
assert_fail "feat: Docker support rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/empty-summary.msg"
printf '%s\n' 'feat:  ' > "$msgfile"
assert_fail "empty summary rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/empty-scope.msg"
printf '%s\n' 'feat(): add widget' > "$msgfile"
assert_fail "empty scope rejected" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/breaking.msg"
printf '%s\n' 'feat!: drop legacy config format' > "$msgfile"
assert "breaking-change marker passes" "run_hook '$msgfile'"

msgfile="$TMP/breaking-scope.msg"
printf '%s\n' 'feat(api)!: drop v1 endpoints' > "$msgfile"
assert "scoped breaking-change marker passes" "run_hook '$msgfile'"

msgfile="$TMP/only-attribution.msg"
printf '%s\n' 'Co-authored-by: Cursor <cursoragent@cursor.com>' > "$msgfile"
assert_fail "attribution-only message rejected after strip" "run_hook_expect_fail '$msgfile'"

msgfile="$TMP/api.msg"
printf '%s\n' 'feat: API rate limiter' > "$msgfile"
assert "feat: API rate limiter passes" "run_hook '$msgfile'"

msgfile="$TMP/tab.msg"
printf '%s\n' 'feat: TabOverview crash fix' > "$msgfile"
assert "feat: TabOverview crash fix passes" "run_hook '$msgfile'"

msgfile="$TMP/merge.msg"
printf '%s\n' 'Merge branch main into feature' > "$msgfile"
assert "Merge passthrough" "run_hook '$msgfile'"

msgfile="$TMP/revert.msg"
printf '%s\n' 'Revert "feat: add widget"' > "$msgfile"
assert "Revert passthrough" "run_hook '$msgfile'"

msgfile="$TMP/empty.msg"
: > "$msgfile"
assert "empty file passes" "run_hook '$msgfile'"

msgfile="$TMP/coauthor.msg"
printf '%s\n' 'feat: add widget' '' 'loads widgets.' 'Co-authored-by: Cursor <cursoragent@cursor.com>' > "$msgfile"
run_hook "$msgfile"
if grep -qiE '^co-authored-by:' "$msgfile"; then
  echo "FAIL: Co-authored-by line not stripped"
  fail=$((fail + 1))
else
  echo "PASS: Co-authored-by line stripped"
  pass=$((pass + 1))
fi

msgfile="$TMP/generated.msg"
printf '%s\n' 'feat: add widget' '' '🤖 Generated with [Claude Code](https://claude.com)' > "$msgfile"
run_hook "$msgfile"
if grep -qiE '^🤖|generated with \[' "$msgfile"; then
  echo "FAIL: Generated-with line not stripped"
  fail=$((fail + 1))
else
  echo "PASS: Generated-with line stripped"
  pass=$((pass + 1))
fi

msgfile="$TMP/signed-ai.msg"
printf '%s\n' 'feat: add widget' '' 'Signed-off-by: AI' > "$msgfile"
run_hook "$msgfile"
if grep -qiE '^signed-off-by:.*\bai\b' "$msgfile"; then
  echo "FAIL: Signed-off-by: AI not stripped"
  fail=$((fail + 1))
else
  echo "PASS: Signed-off-by: AI stripped"
  pass=$((pass + 1))
fi

msgfile="$TMP/signed-human.msg"
printf '%s\n' 'feat: add widget' '' 'Signed-off-by: Claude Martin <claude@example.fr>' > "$msgfile"
run_hook "$msgfile"
if grep -qiF 'Signed-off-by: Claude Martin <claude@example.fr>' "$msgfile"; then
  echo "PASS: human Signed-off-by preserved"
  pass=$((pass + 1))
else
  echo "FAIL: human Signed-off-by stripped"
  fail=$((fail + 1))
fi

msgfile="$TMP/ai-voice.msg"
printf '%s\n' 'feat: add settings panel' '' 'as requested, I added the settings panel.' > "$msgfile"
if run_hook "$msgfile" && grep -q 'warning' "$msgfile.stderr"; then
  echo "PASS: AI-language body warns on stderr but exits 0"
  pass=$((pass + 1))
else
  echo "FAIL: AI-language body should warn on stderr and exit 0"
  fail=$((fail + 1))
fi


msgfile="$TMP/claude-session.msg"
printf '%s\n' 'feat: add widget' '' 'keeps reports in sync.' '' 'Co-Authored-By: Claude <noreply@anthropic.com>' 'Claude-Session: https://claude.ai/code/x' > "$msgfile"
assert "Claude Code trailers stripped, body kept" \
  "run_hook '$msgfile' && ! grep -qiE 'claude' '$msgfile' && grep -q 'keeps reports in sync' '$msgfile'"

# --- wire-hook.sh from outside the repo (plugin install): copy, never link ---
WIRE="$SKILL_ROOT/scripts/wire-hook.sh"
VENDORED=".github/verasic-governance/hooks/commit-msg"
plugin_repo() {
  mkdir -p "$TMP/$1"
  cd "$TMP/$1"
  git init -q -b main
  git config user.email t@t
  git config user.name t
}
try_commit() { git commit -q --allow-empty -m "$1" 2>/dev/null; }

plugin_repo plain
out="$(bash "$WIRE")"
assert "plugin: hook copied into .git/hooks" "cmp -s '$HOOK' .git/hooks/commit-msg && test -x .git/hooks/commit-msg"
assert "plugin: core.hooksPath untouched" "test -z \"\$(git config --local core.hooksPath)\""
assert "plugin: bad subject blocked by git" "! try_commit 'Added stuff.'"
assert "plugin: trailer stripped by git" \
  "try_commit \$'feat: add x\n\nCo-Authored-By: Claude <noreply@anthropic.com>' && ! git log -1 --format=%B | grep -qi co-authored"
echo '# old copy' >> .git/hooks/commit-msg
assert "plugin: re-run refreshes an old copy" "bash '$WIRE' >/dev/null && cmp -s '$HOOK' .git/hooks/commit-msg"

plugin_repo foreign
printf '#!/bin/sh\nexit 0\n' > .git/hooks/commit-msg
chmod +x .git/hooks/commit-msg
rc=0; out="$(bash "$WIRE")" || rc=$?
assert "plugin: foreign commit-msg kept, exit 3" "test $rc -eq 3 && test \"\$(wc -l < .git/hooks/commit-msg)\" -eq 2"
assert "plugin: chain advice names the repo copy, not the plugin folder" \
  "test -f $VENDORED && grep -qF '$VENDORED' <<<\"\$out\" && ! grep -qF '$SKILL_ROOT' <<<\"\$out\""

plugin_repo otherhook
printf '#!/bin/sh\nexit 0\n' > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
assert "plugin: an unrelated hook does not block wiring" "bash '$WIRE' >/dev/null && test -x .git/hooks/commit-msg"

plugin_repo hookspath
mkdir -p .husky
git config core.hooksPath .husky
rc=0; out="$(bash "$WIRE")" || rc=$?
assert "plugin: foreign core.hooksPath kept, exit 3" "test $rc -eq 3 && test \"\$(git config core.hooksPath)\" = .husky"

plugin_repo lefthook
printf 'pre-commit:\n  commands:\n    lint:\n      run: "true"\n' > lefthook.yml
rc=0; out="$(bash "$WIRE")" || rc=$?
assert "plugin: lefthook snippet names the repo copy, exit 3" "test $rc -eq 3 && grep -qF 'bash \"$VENDORED\" {1}' <<<\"\$out\""
printf 'commit-msg:\n  commands:\n    verasic:\n      run: bash "%s" {1}\n' "$VENDORED" >> lefthook.yml
assert "plugin: lefthook with the snippet counts as wired" "bash '$WIRE' >/dev/null"
cd "$SKILL_ROOT"

echo "---"
echo "regression: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
