#!/usr/bin/env bash
set -euo pipefail

REPO="https://github.com/Milkywayrules/verasic-skills"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# VERASIC_REF pins a release tag, for example VERASIC_REF=v0.2.11. Without it you get
# the latest main, even when you fetched this script from a tag.
REF="${VERASIC_REF:-main}"
if ! git clone --quiet --depth 1 --branch "$REF" "$REPO" "$TMP"; then
  echo "setup: could not fetch $REF from $REPO. Nothing was installed." >&2
  exit 1
fi

mkdir -p .cursor/agents .cursor/rules .cursor/skills
cp -r "$TMP/cursor/agents/." .cursor/agents/
cp -r "$TMP/cursor/rules/."    .cursor/rules/
cp -r "$TMP/skills/."          .cursor/skills/

echo "✅ verasic skills installed into .cursor/ — try /verasic-bugbot, /verasic-secbot, /verasic-fusion, /verasic-deep-research, /verasic-improve-and-extract, /verasic-git-commits-audit, /verasic-agent-disclosure, /verasic-github-cli-init, or /verasic-github-governance-init"
echo "➡️  next: run /verasic-init — it shows a plan first; confirm, then apply with --yes"
