#!/usr/bin/env bash
set -euo pipefail

# Regression for release.sh against throwaway git repos and a stub gh. No network.

SCRIPT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/release.sh"
WORKFLOW="$(dirname "$SCRIPT")/../.github/workflows/verasic-release.yml"

pass=0
fail=0
ok()  { echo "PASS: $1"; pass=$((pass + 1)); }
bad() { echo "FAIL: $1"; fail=$((fail + 1)); }
# expect <name> <exit code> <text in output> <command...>
expect() {
  local name="$1" want="$2" text="$3" out code=0
  shift 3
  out="$("$@" 2>&1)" || code=$?
  if [[ "$code" == "$want" && "$out" == *"$text"* ]]; then ok "$name"; else bad "$name (exit $code: $out)"; fi
}

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
export GIT_CONFIG_GLOBAL="$TMP/gitconfig" GIT_CONFIG_NOSYSTEM=1
git config --file "$GIT_CONFIG_GLOBAL" user.name test
git config --file "$GIT_CONFIG_GLOBAL" user.email test@example.com
git config --file "$GIT_CONFIG_GLOBAL" init.defaultBranch main
export VERASIC_REPO_ROOT="$TMP/repo" GITHUB_REPOSITORY=owner/repo GH_STATE="$TMP/gh" REMOTE_DIR="$TMP/remote.git"
unset GITHUB_ACTIONS

# stub gh: releases are files in $GH_STATE; `release create` also makes the tag, as GitHub does
mkdir -p "$TMP/bin" "$GH_STATE"
cat > "$TMP/bin/gh" <<'STUB'
#!/usr/bin/env bash
if [[ -f "$GH_STATE/down" ]]; then echo 'gh: Bad gateway (HTTP 502)' >&2; exit 1; fi
if [[ "$1" == api ]]; then
  if [[ -f "$GH_STATE/${2##*/}" ]]; then echo false; else echo 'gh: Not Found (HTTP 404)' >&2; exit 1; fi
else
  if [[ -f "$GH_STATE/refuse" ]]; then echo 'HTTP 403: Resource not accessible by integration' >&2; exit 1; fi
  version="$3"
  while [[ $# -gt 0 ]]; do
    case "$1" in --target) target="$2" ;; --notes-file) cp "$2" "$GH_STATE/notes" ;; esac
    shift
  done
  git --git-dir="$REMOTE_DIR" rev-parse -q --verify "refs/tags/$version" >/dev/null || git --git-dir="$REMOTE_DIR" tag "$version" "$target"
  touch "$GH_STATE/$version"
  echo create >> "$GH_STATE/calls"
fi
STUB
chmod +x "$TMP/bin/gh"
export PATH="$TMP/bin:$PATH"

git init -q --bare "$TMP/remote.git"
git init -q "$TMP/repo"
cd "$TMP/repo"
git remote add origin "$TMP/remote.git"

bump() { # version, skill version
  printf '%s\n' "$1" > bundle.tag
  printf '# lock\nskill-a=%s\nskill-b=1.0.0\n' "$2" > versions.lock
  { printf '# Changelog\n\n## Unreleased\n\n_(none)_\n\n## %s\n\n**Bundle tag `%s`** — about %s.\n\n### Added\n\n- change in %s\n\n### Install\n\nold install text\n' "$1" "$1" "$1" "$1"
    [[ ! -f CHANGELOG.md ]] || sed -n '/^## v/,$p' CHANGELOG.md | sed '1i\\'; } > CHANGELOG.new
  mv CHANGELOG.new CHANGELOG.md
  git add -A; git commit -qm "release $1"
}

bump v0.1.9 1.0.0; first="$(git rev-parse HEAD)"
git tag v0.1.9; git push -q origin main v0.1.9; touch "$GH_STATE/v0.1.9"
expect 'plan: a published version needs nothing' 0 'publish=false' bash "$SCRIPT" plan
rm "$GH_STATE/v0.1.9"
expect 'plan: a tag without a release is unfinished' 0 'publish=true' bash "$SCRIPT" plan
touch "$GH_STATE/v0.1.9" "$GH_STATE/down"
expect 'plan: a GitHub outage is an error, not "missing"' 1 'cannot read release' bash "$SCRIPT" plan
rm "$GH_STATE/down"

git switch -qc pr
bump v0.1.10 1.1.0
expect 'check-pr: accepts a higher version (10 > 9)' 0 'merging publishes v0.1.10' bash "$SCRIPT" check-pr main
echo note >> README; git add -A; git commit -qm docs
expect 'check-pr: no bump publishes nothing' 0 'publishes nothing' bash "$SCRIPT" check-pr HEAD~1
git switch -q main; git merge -q --ff-only pr~1; bumped="$(git rev-parse HEAD)"
git switch -qc back
sed -i.bak 's/^## v0.1.10$/## v0.1.8/' CHANGELOG.md; rm CHANGELOG.md.bak; echo v0.1.8 > bundle.tag; git commit -qam back
expect 'check-pr: refuses a lower version' 1 'goes back' bash "$SCRIPT" check-pr main
expect 'plan: refuses a version below the newest tag' 1 'older than the newest tag' bash "$SCRIPT" plan
echo v0.1.11 > bundle.tag; git commit -qam 'no changelog'
expect 'check-pr: needs a changelog section' 1 'no text under' bash "$SCRIPT" check-pr main
echo 'v1; id' > bundle.tag; git commit -qam 'bad version'
expect 'plan: refuses a malformed version' 1 'must be vX.Y.Z' bash "$SCRIPT" plan
git switch -q main

echo later >> README; git add -A; git commit -qm 'later merge'; git push -q origin main
expect 'plan: releases the bump commit, not later merges' 0 "commit=$bumped" bash "$SCRIPT" plan
expect 'verify: fails while the tag is missing' 1 'has no tag' bash "$SCRIPT" verify v0.1.10
expect 'publish: refuses outside CI' 1 'CI only' bash "$SCRIPT" publish v0.1.10 "$bumped"
export GITHUB_ACTIONS=true
touch "$GH_STATE/down"
expect 'verify: a GitHub outage is reported as such' 1 'cannot read release' env VERASIC_RELEASE_RETRY_DELAY=0 bash "$SCRIPT" verify v0.1.9
rm "$GH_STATE/down"
expect 'publish: refuses a commit of another version' 1 'does not carry' bash "$SCRIPT" publish v0.1.10 "$first"
touch "$GH_STATE/refuse"
expect 'publish: explains a refusal by GitHub' 1 'bump to a new version' bash "$SCRIPT" publish v0.1.10 "$bumped"
rm "$GH_STATE/refuse"
expect 'publish: creates the release' 0 '' bash "$SCRIPT" publish v0.1.10 "$bumped"
if [[ "$(git --git-dir="$REMOTE_DIR" rev-parse v0.1.10)" == "$bumped" ]]; then ok 'publish: tag points to the bump commit'; else bad 'publish: tag points to the bump commit'; fi
expect 'publish: a second run changes nothing' 0 'already published' bash "$SCRIPT" publish v0.1.10 "$bumped"
if [[ "$(wc -l < "$GH_STATE/calls" | tr -d ' ')" == 1 ]]; then ok 'publish: created once'; else bad 'publish: created once'; fi

notes="$(cat "$GH_STATE/notes")"
[[ "$notes" == *'| skill-a | 1.1.0 | was 1.0.0 |'* && "$notes" == *'| skill-b | 1.0.0 | unchanged |'* ]] && ok 'notes: version table' || bad 'notes: version table'
[[ "$notes" == *'change in v0.1.10'* && "$notes" != *'change in v0.1.9'* ]] && ok 'notes: only the new section' || bad 'notes: only the new section'
[[ "$notes" == *'@v0.1.10 --skill'* && "$notes" != *'old install text'* && "$notes" != *'Bundle tag'* ]] && ok 'notes: install text is generated' || bad 'notes: install text is generated'

git fetch -q --tags origin
bump v0.1.11 1.2.0; bump v0.1.12 1.3.0
notes="$(bash "$SCRIPT" notes v0.1.12 HEAD)"
[[ "$notes" == *'## Changes in v0.1.12'*'## Changes in v0.1.11'* && "$notes" != *'Changes in v0.1.10'* && "$notes" == *'was 1.1.0'* ]] && ok 'notes: include versions that were never tagged' || bad 'notes: include versions that were never tagged'

git --git-dir="$REMOTE_DIR" fetch -q "$TMP/repo" main; git push -q origin main; git push -q origin "$first:refs/tags/v0.1.12"
expect 'plan: refuses a tag on a commit of another version' 1 'bundle.tag is different' bash "$SCRIPT" plan
expect 'publish: never moves a tag' 1 'never moved' bash "$SCRIPT" publish v0.1.12 HEAD
git switch -qc reuse main~1; bump v0.1.12 1.3.0
expect 'check-pr: refuses a version whose tag exists' 1 'already exists' bash "$SCRIPT" check-pr main~1

# only the publish job may write
publish_job="$(sed -n '/^  publish:/,/^  verify:/p' "$WORKFLOW")"
if [[ "$(grep -c 'contents: write' "$WORKFLOW")" == 1 && "$publish_job" == *'contents: write'* ]]; then
  ok 'workflow: write access in the publish job only'
else
  bad 'workflow: write access in the publish job only'
fi
if [[ "$publish_job" =~ npm|npx|test-all ]]; then bad 'workflow: publish runs no other code'; else ok 'workflow: publish runs no other code'; fi

echo "---"
echo "release regression: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
