#!/usr/bin/env bash
set -euo pipefail

# Release steps used by .github/workflows/verasic-release.yml. The version in bundle.tag is
# the only input: once it is on main, the workflow publishes that tag and GitHub Release.

REPO_ROOT="${VERASIC_REPO_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
REMOTE="${VERASIC_RELEASE_REMOTE:-origin}"
SLUG="${GITHUB_REPOSITORY:-Milkywayrules/verasic-skills}"
cd "$REPO_ROOT"

usage() {
  cat <<'USAGE'
release — plan, publish and verify the version in bundle.tag

Usage:
  release.sh check-pr <base-ref>       a version bump is valid to merge (offline except the tag lookup)
  release.sh plan                      print version, commit and whether it still has to be published
  release.sh notes <version> <commit>  print the release notes
  release.sh publish <version> <commit>  create the tag and GitHub Release (CI only)
  release.sh verify <version>          the release exists and pinned installs of it work
USAGE
}

die() { echo "release: $*" >&2; exit 1; }

valid_version() { [[ "$1" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; }

version_at() { git show "$1:bundle.tag" | tr -d '[:space:]'; }

# prints the commit a remote tag points to; empty when the tag does not exist
remote_tag_commit() {
  local out
  out="$(git ls-remote "$REMOTE" "refs/tags/$1" "refs/tags/$1^{}")" || die "cannot read tags from $REMOTE"
  awk '{ if ($2 ~ /\^\{\}$/) peeled = $1; else plain = $1 } END { print (peeled ? peeled : plain) }' <<<"$out"
}

highest_remote_version() {
  local out
  out="$(git ls-remote --tags --refs "$REMOTE" 'v*')" || die "cannot read tags from $REMOTE"
  awk '{ sub("refs/tags/", "", $2); print $2 }' <<<"$out" | { grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' || true; } | sort -V | tail -1
}

newer_than() { [[ "$1" != "$2" && "$(printf '%s\n%s\n' "$1" "$2" | sort -V | tail -1)" == "$1" ]]; }

# yes | no — anything other than a clear 404 is an error, never "no"
release_exists() {
  local out
  if out="$(gh api "repos/$SLUG/releases/tags/$1" --jq '.draft' 2>&1)"; then
    [[ "$out" == false ]] && echo yes || echo no
  elif grep -q 'HTTP 404' <<<"$out"; then
    echo no
  else
    die "cannot read release $1: $out"
  fi
}

# body of one changelog section, without its heading
changelog_section() {
  git show "$2:CHANGELOG.md" | awk -v want="## $1" '
    $0 == want { on = 1; next }
    on && /^## / { exit }
    on { print }'
}

require_changelog() {
  local text
  text="$(changelog_section "$1" "$2")"
  [[ "$text" =~ [^[:space:]] ]] || die "CHANGELOG.md has no text under '## $1'"
}

cmd_check_pr() {
  local base="$1" version old top tagged
  version="$(version_at HEAD)"
  valid_version "$version" || die "bundle.tag must be vX.Y.Z, got '$version'"
  require_changelog "$version" HEAD
  top="$(git show HEAD:CHANGELOG.md | awk '/^## v[0-9]+\.[0-9]+\.[0-9]+$/ && !seen { print; seen = 1 }')"
  [[ "$top" == "## $version" ]] || die "the newest changelog section is '${top#\#\# }', bundle.tag is $version"
  old="$(version_at "$base")"
  if [[ "$version" == "$old" ]]; then
    echo "release: bundle.tag stays at $version, merging publishes nothing"
    return 0
  fi
  newer_than "$version" "$old" || die "bundle.tag goes back from $old to $version"
  tagged="$(remote_tag_commit "$version")"
  [[ -z "$tagged" ]] || die "tag $version already exists; pick a new version"
  echo "release: merging publishes $version"
}

cmd_plan() {
  local version commit tagged highest released publish=true
  version="$(version_at HEAD)"
  valid_version "$version" || die "bundle.tag must be vX.Y.Z, got '$version'"
  # the commit that set the version, so later merges do not slip into the release
  commit="$(git log -1 --first-parent --format=%H -- bundle.tag)"
  [[ -n "$commit" ]] || die "no commit sets bundle.tag; is this a full clone?"
  [[ "$(version_at "$commit")" == "$version" ]] || die "$commit does not set $version"
  tagged="$(remote_tag_commit "$version")"
  if [[ -n "$tagged" ]]; then
    git cat-file -e "$tagged^{commit}" 2>/dev/null || die "tag $version points to $tagged, which is not in this clone"
    [[ "$(version_at "$tagged")" == "$version" ]] || die "tag $version points to $tagged, where bundle.tag is different"
    commit="$tagged"
    released="$(release_exists "$version")"
    if [[ "$released" == yes ]]; then publish=false; fi
  else
    highest="$(highest_remote_version)"
    [[ -z "$highest" ]] || newer_than "$version" "$highest" || die "$version is older than the newest tag $highest"
  fi
  require_changelog "$version" "$commit"
  printf 'version=%s\ncommit=%s\npublish=%s\n' "$version" "$commit" "$publish"
}

lock_at() { git show "$1:versions.lock" 2>/dev/null | grep -E '^[a-z0-9-]+=' || true; }

cmd_notes() {
  local version="$1" commit="$2" previous="" v name ver old note sections=() body
  valid_version "$version" || die "bad version '$version'"
  while read -r v; do
    if newer_than "$version" "$v"; then previous="$v"; fi
  done < <(git tag -l 'v*' | { grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' || true; } | sort -V)

  echo "## verasic-skills $version"
  echo
  echo "Bundle snapshot. Per-skill versions${previous:+, compared with $previous}:"
  echo
  echo '| Skill | Version | Notes |'
  echo '| --- | --- | --- |'
  while IFS='=' read -r name ver; do
    old=""
    [[ -z "$previous" ]] || old="$(lock_at "$previous" | awk -F= -v n="$name" '$1 == n { print $2 }')"
    if [[ -z "$old" ]]; then note=new; elif [[ "$old" == "$ver" ]]; then note=unchanged; else note="was $old"; fi
    echo "| $name | $ver | $note |"
  done < <(lock_at "$commit")

  # versions that were never tagged since the previous release belong in these notes too
  while read -r v; do
    if [[ "$v" == "$version" ]] || { newer_than "$version" "$v" && [[ -n "$previous" ]] && newer_than "$v" "$previous"; }; then
      sections+=("$v")
    fi
  done < <(git show "$commit:CHANGELOG.md" | sed -nE 's/^## (v[0-9]+\.[0-9]+\.[0-9]+)$/\1/p')
  for v in "${sections[@]}"; do
    body="$(changelog_section "$v" "$commit" | awk '
      /^```/ { fence = !fence }
      !fence && /^### / { skip = ($0 == "### Install") }
      !skip { print }' | sed -E '1,/[^[:space:]]/ s/^\*\*Bundle tag `v[0-9.]+`\*\* — //')"
    echo
    if ((${#sections[@]} > 1)); then echo "## Changes in $v"; echo; fi
    printf '%s\n' "$body" | sed '/./,$!d'
  done

  cat <<NOTES

### Install

Cursor:

\`\`\`bash
npx skills add $SLUG@$version --skill '*' -y
bash .agents/skills/verasic-init/scripts/init.sh --yes --profile cursor-hybrid
\`\`\`

Claude Code: install the plugin with the command in the README, then run \`/verasic-init\`.
NOTES
}

cmd_publish() {
  local version="$1" commit="$2" tagged released=no notes
  valid_version "$version" || die "bad version '$version'"
  [[ "${GITHUB_ACTIONS:-}" == true ]] || die "publish runs in CI only; see references/release-protocol.md"
  [[ "$(version_at "$commit")" == "$version" ]] || die "$commit does not carry $version"
  tagged="$(remote_tag_commit "$version")"
  [[ -z "$tagged" || "$tagged" == "$commit" ]] || die "tag $version already points to $tagged; tags are never moved"
  [[ -z "$tagged" ]] || released="$(release_exists "$version")"
  if [[ "$released" == yes ]]; then
    echo "release: $version is already published"
    return 0
  fi
  notes="$(mktemp)"
  cmd_notes "$version" "$commit" > "$notes"
  if ! gh release create "$version" --repo "$SLUG" --target "$commit" --title "$version" --notes-file "$notes" --latest; then
    rm -f "$notes"
    die "GitHub refused $version. If a later merge changed .github/workflows, Actions may not tag the older commit: bump to a new version, or create the release by hand (references/release-protocol.md)"
  fi
  rm -f "$notes"
  tagged="$(remote_tag_commit "$version")"
  [[ "$tagged" == "$commit" ]] || die "tag $version points to '${tagged:-nothing}', expected $commit"
}

retry() {
  local n
  for n in 1 2 3; do
    if "$@"; then return 0; fi
    [[ "$n" == 3 ]] || sleep "${VERASIC_RELEASE_RETRY_DELAY:-10}"
  done
  return 1
}

# every installed skill equals the tagged one, and none is missing
same_skills() {
  local expected="$1" installed="$2" dir name bad=0
  for dir in "$expected"/skills/*/; do
    name="$(basename "$dir")"
    diff -r "$dir" "$installed/$name" >/dev/null 2>&1 || { echo "release: $name differs from the tag" >&2; bad=1; }
  done
  return "$bad"
}

install_with_setup() {
  rm -rf "$1" && mkdir -p "$1" && (cd "$1" && VERASIC_REF="$2" bash "$3/setup.sh" >/dev/null)
}

install_with_skills_cli() {
  rm -rf "$1" && mkdir -p "$1" && (cd "$1" && npx --yes skills add "$SLUG@$2" --skill '*' --yes </dev/null >"$1.log" 2>&1) || { tail -20 "$1.log" >&2; return 1; }
}

cmd_verify() {
  local version="$1" commit released
  valid_version "$version" || die "bad version '$version'"
  commit="$(remote_tag_commit "$version")"
  [[ -n "$commit" ]] || die "$version is on main but has no tag"
  released="$(release_exists "$version")"
  [[ "$released" == yes ]] || die "$version has a tag but no published GitHub Release"
  WORK="$(mktemp -d)"
  trap 'rm -rf "$WORK"' EXIT
  git cat-file -e "$commit^{commit}" 2>/dev/null || die "tag commit $commit is not in this clone"
  [[ "$(version_at "$commit")" == "$version" ]] || die "tag $version points to a commit of another version"
  mkdir "$WORK/tag"
  git archive "$commit" | tar -x -C "$WORK/tag"
  retry install_with_setup "$WORK/setup" "$version" "$WORK/tag" || die "setup.sh cannot install $version"
  same_skills "$WORK/tag" "$WORK/setup/.cursor/skills" || die "setup.sh installed something other than $version"
  retry install_with_skills_cli "$WORK/cli" "$version" || die "npx skills cannot install $version"
  same_skills "$WORK/tag" "$WORK/cli/.agents/skills" || die "npx skills installed something other than $version"
  echo "release: $version is published and both pinned installs match the tag"
}

case "${1:-}" in
  check-pr) [[ $# -eq 2 ]] || { usage >&2; exit 2; }; cmd_check_pr "$2" ;;
  plan)     [[ $# -eq 1 ]] || { usage >&2; exit 2; }; cmd_plan ;;
  notes)    [[ $# -eq 3 ]] || { usage >&2; exit 2; }; cmd_notes "$2" "$3" ;;
  publish)  [[ $# -eq 3 ]] || { usage >&2; exit 2; }; cmd_publish "$2" "$3" ;;
  verify)   [[ $# -eq 2 ]] || { usage >&2; exit 2; }; cmd_verify "$2" ;;
  --help|-h) usage ;;
  *) usage >&2; exit 2 ;;
esac
