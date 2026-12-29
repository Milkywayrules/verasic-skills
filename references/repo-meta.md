# verasic-skills — repo meta (maintainers)

Settings and conventions that live outside the codebase. Apply in GitHub repo settings.

## Branch protection (`main`)

Two rulesets guard releases, because a merge to `main` can publish one:

| File | Effect |
| ---- | ------ |
| `.github/rulesets/protect-main.json` | changes only through a pull request, `ci` must be green on the latest `main`, squash only, no force-push or deletion |
| `.github/rulesets/protect-release-tags.json` | a `v*` tag cannot be moved or deleted once it exists |

Nobody can bypass them, the owner included. Approvals stay at 0 while there is one maintainer, since GitHub does not let you approve your own PR. Raise it when a second person gets write access.

GitHub does not read these files by itself. Import each one under **Settings → Rules → Rulesets → New ruleset → Import a ruleset**, and import again after a change here.

`ci` runs every gate on every PR. The other workflows are path-filtered for fast feedback and must not be required: a required check that does not start blocks the merge. `scripts/check-rulesets.sh` guards this.

## Releases

`verasic-release` publishes them; see [release-protocol.md](release-protocol.md). Merging a new `bundle.tag` to `main` creates the tag and GitHub Release, so treat write access to `main` as release access.

Never move or force-push release tags.

## Security tab

Enable **Security policy** → point to [SECURITY.md](../SECURITY.md).

## Dependabot (optional)

- GitHub Actions: pin major versions or SHA for `actions/checkout`
- Not applicable to skill content (no npm/pip deploy from this repo)

## skills.sh listing

After a release: verify [skills.sh](https://skills.sh/milkywayrules/verasic-skills) shows expected
scanner notes. Critical/Snyk on harness skills is expected — see SECURITY.md.

## Skill evolution policy

Newer skills (fusion, deep-research) ship exhaustive protocol tests and richer publish gates.
Older skills stay on regression-only CI until touched — then bring up to the current bar
incrementally, not big-bang retrofits.
