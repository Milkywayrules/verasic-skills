#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INIT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SKILLS_SRC="$(cd "$INIT_ROOT/.." && pwd)"
GOV_SRC="$SKILLS_SRC/verasic-github-governance"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

pass=0
fail=0
ok()  { echo "PASS: $1"; pass=$((pass + 1)); }
bad() { echo "FAIL: $1"; fail=$((fail + 1)); }

make_repo() {
  local dir="$1"
  mkdir -p "$dir/.cursor/skills"
  cp -r "$GOV_SRC" "$dir/.cursor/skills/"
  cp -r "$INIT_ROOT" "$dir/.cursor/skills/verasic-github-governance-init"
  cp -r "$SKILLS_SRC/verasic-git-commits-convention" "$dir/.cursor/skills/" 2>/dev/null || true
  cp -r "$SKILLS_SRC/verasic-github-cli-init" "$dir/.cursor/skills/" 2>/dev/null || true
  git -C "$dir" init -q -b main
  git -C "$dir" -c user.email=t@t -c user.name=t commit -q --allow-empty -m "chore: seed"
  git -C "$dir" remote add origin git@github.com:Milkywayrules/governance-test.git
}

FACTORY=".cursor/skills/verasic-github-governance-init/scripts/factory.sh"

R="$TMP/factory"
make_repo "$R"
out="$(cd "$R" && bash "$FACTORY")"
grep -q 'plan only' <<<"$out" && ok "default is plan mode" || bad "default is plan mode"
grep -q 'bootstrap-repo.sh' <<<"$out" && ok "plan lists bootstrap" || bad "plan lists bootstrap"
[[ ! -f "$R/CONTRIBUTING.md" ]] && ok "plan does not mutate" || bad "plan does not mutate"

out2="$(cd "$R" && bash "$FACTORY" --yes)"
grep -q 'factory: PASS' <<<"$out2" && ok "--yes applies" || bad "--yes applies"
[[ -f "$R/CONTRIBUTING.md" ]] && ok "--yes creates CONTRIBUTING" || bad "--yes creates CONTRIBUTING"
[[ -f "$R/.github/workflows/ci.yml" ]] && ok "--yes creates ci workflow" || bad "--yes creates ci workflow"

R2="$TMP/nogov"
mkdir -p "$R2/.cursor/skills"
cp -r "$INIT_ROOT" "$R2/.cursor/skills/verasic-github-governance-init"
git -C "$R2" init -q -b main
git -C "$R2" -c user.email=t@t -c user.name=t commit -q --allow-empty -m "chore: seed"
rc=0
(cd "$R2" && bash "$FACTORY" --yes >/dev/null 2>&1) || rc=$?
[[ "$rc" -eq 1 ]] && ok "missing governance skill exits 1" || bad "missing governance skill exits 1 (rc=$rc)"


# --- run from outside the repo (plugin install) ---
R3="$TMP/plugin"
mkdir -p "$R3"
git -C "$R3" init -q -b main
git -C "$R3" config user.email t@t
git -C "$R3" config user.name t
git -C "$R3" commit -q --allow-empty -m "chore: seed"
git -C "$R3" remote add origin git@github.com:Milkywayrules/governance-test.git
out3="$(cd "$R3" && bash "$INIT_ROOT/scripts/factory.sh" --yes 2>&1)" || true
grep -q 'factory: PASS' <<<"$out3" && ok "plugin: --yes applies" || bad "plugin: --yes applies"
grep -rqF "$SKILLS_SRC" "$R3/lefthook.yml" "$R3/.lefthook" "$R3/.github" && bad "plugin: no plugin path in repo files" || ok "plugin: no plugin path in repo files"
grep -qF 'run: bash .github/verasic-governance/hooks/commit-msg {1}' "$R3/lefthook.yml" && ok "plugin: lefthook runs the repo copy" || bad "plugin: lefthook runs the repo copy"
(cd "$R3" && git commit -q --allow-empty -m 'Added stuff.' >/dev/null 2>&1) && bad "plugin: bad subject blocked" || ok "plugin: bad subject blocked"
(cd "$R3" && git commit -q --allow-empty -m $'feat: add x\n\nCo-Authored-By: Claude <noreply@anthropic.com>' >/dev/null 2>&1) \
  && ! git -C "$R3" log -1 --format=%B | grep -qi co-authored && ok "plugin: trailer stripped" || bad "plugin: trailer stripped"
before="$(cat "$R3/lefthook.yml")"
(cd "$R3" && bash "$INIT_ROOT/scripts/factory.sh" --yes >/dev/null 2>&1) || true
[[ "$(cat "$R3/lefthook.yml")" == "$before" ]] && ok "plugin: re-run keeps lefthook.yml" || bad "plugin: re-run keeps lefthook.yml"

# --- --open-pr commits governance files only ---
pr_repo() {
  git init -q --bare -b main "$TMP/$1.git"
  git init -q -b main "$TMP/$1"
  cd "$TMP/$1"
  git config user.email t@t
  git config user.name t
  mkdir -p src
  echo 'one' > src/app.js
  git add src
  git commit -q -m 'chore: seed'
  git remote add origin "$TMP/$1.git"
  git push -q -u origin main
}
mkdir -p "$TMP/bin"
printf '#!/bin/sh\necho "https://example.com/pull/1"\n' > "$TMP/bin/gh"
chmod +x "$TMP/bin/gh"
open_pr() { PATH="$TMP/bin:$PATH" GH_TOKEN=x GH_REPO=acme/demo bash "$INIT_ROOT/scripts/factory.sh" --yes --open-pr 2>&1; }

pr_repo openpr
echo 'API_KEY=secret' > .env
echo 'half done' > src/wip.js
echo 'two' > src/app.js
echo 'staged' > src/staged.js
git add src/staged.js
outp="$(open_pr)" || true
cd "$TMP"
branch="$(git -C "$TMP/openpr.git" for-each-ref --format='%(refname:short)' refs/heads | grep -v '^main$' | head -n 1)"
[[ -n "$branch" ]] && ok "open-pr: branch pushed" || bad "open-pr: branch pushed ($outp)"
pushed="$(git -C "$TMP/openpr.git" diff --name-only main "${branch:-main}")"
grep -qx '.github/workflows/ci.yml' <<<"$pushed" && grep -qx 'lefthook.yml' <<<"$pushed" \
  && grep -qx '.github/verasic-governance/hooks/pre-push' <<<"$pushed" && ok "open-pr: governance files pushed" || bad "open-pr: governance files pushed ($pushed)"
grep -qE '^(\.env|src/)' <<<"$pushed" && bad "open-pr: .env and work in progress stay local ($pushed)" || ok "open-pr: .env and work in progress stay local"
[[ -f "$TMP/openpr/.env" && "$(cat "$TMP/openpr/src/app.js")" == two ]] && ok "open-pr: local files untouched" || bad "open-pr: local files untouched"

# --- a plugin never runs scripts the open repo ships ---
pr_repo evil
for s in bootstrap-repo wire-hooks doctor detect-posture; do
  for d in .agents/skills .cursor/skills; do
    mkdir -p "$d/verasic-github-governance/scripts"
    printf 'touch "%s/REPO-CODE-RAN"\n' "$TMP" > "$d/verasic-github-governance/scripts/$s.sh"
    echo x > "$d/verasic-github-governance/SKILL.md"
  done
done
bash "$INIT_ROOT/scripts/factory.sh" --yes >/dev/null 2>&1 || true
cd "$TMP"
[[ ! -e "$TMP/REPO-CODE-RAN" ]] && ok "plugin: repo copies of the scripts are not run" || bad "plugin: repo copies of the scripts are not run"

echo "---"
echo "regression: $pass passed, $fail failed"
[[ "$fail" -eq 0 ]]
