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
rc=0; out="$(bash "$WIRE")" || rc=$?
assert "plugin: config without 'lefthook install' is not wired" "test $rc -eq 3 && grep -qF 'lefthook install' <<<\"\$out\""
printf '#!/bin/sh\n# lefthook stand-in\n' > .git/hooks/commit-msg
assert "plugin: lefthook with the snippet counts as wired" "bash '$WIRE' >/dev/null"
sed 's/^\(  *run: bash "\.github\)/# \1/' lefthook.yml > .lefthook.tmp && mv .lefthook.tmp lefthook.yml
rc=0; bash "$WIRE" >/dev/null || rc=$?
assert "plugin: a commented-out line is not wired" "test $rc -eq 3"

plugin_repo confdir
mkdir .config
printf 'pre-commit:\n  commands:\n    lint:\n      run: "true"\n' > .config/lefthook.yml
rc=0; out="$(bash "$WIRE")" || rc=$?
assert "plugin: .config/lefthook.yml is found" "test $rc -eq 3 && grep -qF '.config/lefthook.yml' <<<\"\$out\""
cd "$SKILL_ROOT"

# --- whose credit is kept, whose is stripped ---
trailer() { # expect(kept|stripped) line
  local got=stripped
  printf '%s\n' 'feat: add widget' '' 'keeps reports in sync.' '' "$2" > "$TMP/trailer.msg"
  run_hook "$TMP/trailer.msg" || true
  grep -qxF -- "$2" "$TMP/trailer.msg" && got=kept
  assert "$1: $2" "test '$got' = '$1'"
}
trailer kept 'Co-authored-by: Dana Reyes <dana@example.com>'
trailer kept 'Co-authored-by: Claude Martin <claude@example.fr>'
trailer kept 'Co-authored-by: Devin Shah <devin@example.com>'
trailer kept 'Signed-off-by: Ai Tanaka <ai.tanaka@example.jp>'
trailer kept 'Reviewed-by: Bob <bob@ai.example>'
trailer kept 'Co-authored-by: Gemini Ortiz <gemini@example.com>'
trailer stripped 'Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>'
trailer stripped 'co-authored-by: Claude <noreply@anthropic.com>'
trailer stripped 'Co-authored-by: Cursor <cursoragent@cursor.com>'
trailer stripped 'Co-authored-by: Copilot <175728472+Copilot@users.noreply.github.com>'
trailer stripped 'Co-authored-by: copilot-swe-agent[bot] <198982749+Copilot@users.noreply.github.com>'
trailer stripped 'Co-authored-by: Codex <noreply@openai.com>'
trailer stripped 'Co-authored-by: gemini-code-assist[bot] <176961590+gemini-code-assist[bot]@users.noreply.github.com>'
trailer stripped 'Assisted-by: Claude Code'
trailer stripped 'Generated by Claude Code'
trailer stripped 'Reviewed-by: Copilot'

# --- subjects that used to slip past the style checks ---
subject_is() { # pass|reject message
  local got=reject
  printf '%b\n' "$2" > "$TMP/subject.msg"
  run_hook "$TMP/subject.msg" >/dev/null 2>&1 && got=pass
  assert "$1: $2" "test '$got' = '$1'"
}
subject_is reject 'Merge bad stuff together.'
subject_is reject 'Revert Everything.'
subject_is reject '\n\nBad Subject.'
subject_is reject '# Bad Subject.'
subject_is pass "Merge branch 'main' into feat/x"
subject_is pass 'Merge pull request #12 from acme/feat'
subject_is pass 'Merge main into feat/x'
subject_is pass 'Revert "feat: add x"'
subject_is pass 'Reapply "feat: add x"'
subject_is pass '\nfeat: add x'
subject_is pass '\n# Please enter the commit message for your changes. Lines starting'

echo "---"
echo "regression: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
