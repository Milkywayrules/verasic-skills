# verasic-skills — release protocol

Monorepo git tags track bundle releases; each skill versions independently. `versions.lock`
is the strict release manifest. `integrity.sha256` hashes `VERSION` — they move together.

## Three layers

| Layer            | Location                             | Role                                                      |
| ---------------- | ------------------------------------ | --------------------------------------------------------- |
| Per-skill semver | `skills/<name>/VERSION`              | What changed in that skill                                |
| Release manifest | `versions.lock`                      | Must match every manifest skill `VERSION`                 |
| Bundle tag       | root `bundle.tag` + git tag `vX.Y.Z` | Canonical bundle version; drives generated `@vX.Y.Z` pins |

Users verify installs with `verasic-init` (integrity hash check) and read the **versions**
section. `--check-updates` compares local `VERSION` to upstream per skill.

## Release checklist (required)

1. Finish skill changes + skill regression / protocol tests + live harness if applicable.
2. Bump **only changed** skills: `skills/<name>/VERSION` (semver `X.Y.Z`).
3. Update `versions.lock` for those skills — leave unchanged skills as-is.
4. Regenerate integrity for bumped skills:

   ```bash
   bash scripts/refresh-integrity.sh <skill-name>
   # or: bash scripts/refresh-integrity.sh --all
   ```

5. Run the repo version gate:

   ```bash
   bash scripts/check-versions.sh
   bash scripts/test-versions-regression.sh
   bash scripts/check-bundle-pins.sh
   bash scripts/check-manifest-claims.sh
   bash scripts/test-all.sh   # full local router before the PR (includes gates above)
   ```

6. Run affected skill exhaustive gates when the skill ships protocol tests.
7. Update [CHANGELOG.md](../CHANGELOG.md). Bump bundle version:

   ```bash
   bash scripts/release-bump.sh vX.Y.Z
   ```

   Move the `## Unreleased` entries in the changelog under a new `## vX.Y.Z` heading; the release notes come from that section. The script sets root `bundle.tag`, runs `sync-bundle-tag.sh` (governance `@vX.Y.Z` pins and the Claude Code plugin version — plugin users only get an update when it changes), and runs `check-bundle-pins.sh`.

8. Open a PR. `ci` checks the bump and runs `test-all.sh`; `verasic-release` shows the release notes in its run summary. **Merging this PR publishes the release**, so merge only with the owner's approval.
9. After the merge, wait for the `verasic-release` run on `main`. It tests the bump commit, creates the tag and GitHub Release, then installs `@vX.Y.Z` with `setup.sh` and `npx skills` and compares the files with the tag.

**A release is done when that run is green, not when the PR is merged.** Whoever merges reports the result of the run. Do not create the tag by hand in the normal flow.

**Never** tag without passing `check-versions.sh`. **Never** bump `VERSION` without
refreshing `integrity.sha256`. **`versions.lock` entry order must match `manifest.txt`.**

## When a release fails

- **A test failed:** nothing was published. Fix it on `main` and bump to a new version.
- **Publish or verify failed for a passing reason** (GitHub or npm was down): run the `verasic-release` workflow again from the Actions tab. It skips what is already there and never moves a tag.
- **GitHub refused the tag:** Actions may not tag a commit whose `.github/workflows/` files differ from `main`. This happens when a workflow change was merged before the release finished. Bump to a new version, or create it by hand:

  ```bash
  bash scripts/release.sh notes vX.Y.Z <full-commit-sha> > notes.md
  gh release create vX.Y.Z --target <full-commit-sha> --title vX.Y.Z --notes-file notes.md
  ```

  Then run the workflow again to verify it.

A daily run of the same workflow fails when the version on `main` has no release or cannot be installed. GitHub pauses scheduled runs after 60 days without activity in the repo.

## Semver guidance

| Change                     | Bump                                                                        |
| -------------------------- | --------------------------------------------------------------------------- |
| New skill                  | Add to `manifest.txt`, `versions.lock`, tag minor or patch per team cadence |
| Protocol / behavior change | Patch (or minor if breaking contract) for that skill only                   |
| Docs-only inside skill     | Patch optional — prefer patch when integrity-listed files change            |

Repo tag patch (`v0.1.4`) is fine when only one skill patches. Tag does **not** have to equal
every skill version.

## Pin installs

```bash
# floating latest
npx skills add Milkywayrules/verasic-skills

# pin bundle
npx skills add Milkywayrules/verasic-skills@vX.Y.Z
```

After install, `bash .cursor/skills/verasic-init/scripts/init.sh --list` shows local
`VERSION` per skill. Strict integrity (default) fails on tampered or mismatched hashes.

## CI enforcement

`.github/workflows/verasic-versions.yml` runs on every push/PR touching `versions.lock`,
`skills/**/VERSION`, `skills/**/integrity.sha256`, or version scripts. It runs
`check-versions.sh`, `test-versions-regression.sh`, and `check-references.sh`.
A new `bundle.tag` on `main` runs `verasic-release`: `test-all.sh`, tag, GitHub Release, install check.
Failing `check-versions.sh` blocks merge.
