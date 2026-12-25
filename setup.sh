#!/usr/bin/env bash
set -euo pipefail

REPO="https://github.com/Milkywayrules/verasic-skills"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Install the release this script belongs to, not whatever main holds today.
# VERASIC_REF picks another tag or branch.
RELEASE=v0.2.11
REF="${VERASIC_REF:-$RELEASE}"
if ! git clone --quiet --depth 1 --branch "$REF" "$REPO" "$TMP" 2>/dev/null; then
  echo "setup: could not fetch $REF from $REPO. Nothing was installed. If the release is not published yet, run with VERASIC_REF=main." >&2
  exit 1
fi

mkdir -p .cursor/agents .cursor/rules .cursor/skills
cp -r "$TMP/cursor/agents/." .cursor/agents/
cp -r "$TMP/cursor/rules/."    .cursor/rules/
cp -r "$TMP/skills/."          .cursor/skills/

echo "✅ verasic skills installed into .cursor/ — try /verasic-bugbot, /verasic-secbot, /verasic-fusion, /verasic-deep-research, /verasic-git-commits-audit, /verasic-agent-disclosure, /verasic-github-cli-init, or /verasic-github-governance-init"
echo "➡️  next: run /verasic-init — it shows a plan first; confirm, then apply with --yes"
