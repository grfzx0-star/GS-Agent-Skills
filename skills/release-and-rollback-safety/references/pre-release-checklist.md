# Pre-Release Checklist (P-020, P-023)

The gate that runs against the exact artifact being promoted. Every line records a command
and its output, or a `NOT VERIFIED` label with the reason.

## 1. Identify the artifact

```bash
git rev-parse HEAD            # commit SHA
git status --porcelain        # must be empty for the released tree
git describe --tags --always  # tag, if any
```

Container image: record the digest (`sha256:...`), not the tag. Mobile or package builds:
record the build number and the version string.

Record the combined triple in the report: **artifact version + config version + migration
version**.

## 2. Confirm the checks ran on that artifact

- the full test suite, linter, and type-check ran on this commit, not an earlier one
- the build artifact was produced from this commit and its digest is recorded
- the dependency audit is clean for the full dependency tree, not only dev
- any skipped check is `NOT VERIFIED` with the reason, never `PASS`

If a check ran on a different revision, re-run it or mark it `NOT VERIFIED` for this
release.

## 3. Version pinning (P-023)

| Item | Requirement | Bad |
| --- | --- | --- |
| Container image | digest pinned | `:latest` |
| Dependencies | lockfile committed, exact versions | floating ranges in the deployed build |
| Toolchain | version pinned in the repo | "whatever the runner has" |
| Release tag | immutable, unique | re-tagged or moved tag |
| Shared config | versioned or recorded before edit | hand-edited in place with no record |

## 4. Configuration and environment drift

- Diff the proposed configuration against the current value; record both.
- Confirm the previous value is stored somewhere restorable before changing a shared
  environment.
- Confirm required secrets exist in the target environment by name only — never print
  values, and never copy them into the release report.

## 5. Rollback readiness

- The rollback plan exists and names the trigger, commands, owner, and restore time.
- The previous artifact is still available to redeploy.
- The migration (if any) has a reverse step or a compensating action.
- A rollback that has never been executed is recorded as `NOT VERIFIED`.

## 6. Freeze check

- No unrelated change is riding along in the release branch.
- Every commit in the range is reviewed by someone other than its author.
- The release notes list user-visible changes and any breaking change with its migration
  step.

## Gate summary template

```
Artifact:  commit <sha> · tag <tag|none> · image <digest|n/a>
Checks:    <command> -> <result>            [PASS|FAIL|NOT VERIFIED]
Config:    <name> <old|new> (no secret values) [PASS|FAIL|NOT VERIFIED]
Migration: <id> forward/reverse documented  [PASS|NOT VERIFIED]
Rollback:  trigger=<...> owner=<...> restore_time=<...> [PASS|NOT VERIFIED]
```
