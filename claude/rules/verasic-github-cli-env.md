# verasic-github-cli-init

Local GitHub CLI auth for AI agent harnesses. The verasic-skills plugin sets
`VERASIC_SKILLS_ROOT` in Bash; if it is empty, the plugin is not active: skip the
scripts below, keep the rules, and tell the user.

## Secrets tiers (never mix)

- **local agents** → `.github-agent.local` (+ optional `direnv` via repo-root `.envrc`)
- **CI** → GitHub Actions secrets / `GITHUB_TOKEN`
- **production** → Doppler, Vault, Coolify — not agent credential files

## Before any `gh` command

Environment variables do not carry over between Bash calls. If `GH_TOKEN` is unset, load
it in the same command as `gh`:

```bash
source "$VERASIC_SKILLS_ROOT/verasic-github-cli-init/scripts/load-gh-env.sh" && gh pr list
```

Verify with `bash "$VERASIC_SKILLS_ROOT/verasic-github-cli-init/scripts/check-gh.sh"` — not bare `gh auth status` (can leak a token prefix).

## Usage

- use `gh` for PRs, issues, workflow runs — not browser automation for GitHub
- pass `-R "${GH_REPO}"` when repo auto-detection fails
- `git push` over SSH uses SSH keys; `GH_TOKEN` is for `gh` / GitHub API only
- never log, echo, or commit `GH_TOKEN`, `GITHUB_TOKEN`, or PAT strings
- to set up a repo, suggest that the user runs `/verasic-github-cli-init`
