---
name: release-and-rollback-safety
description: Makes every release reversible and evidence-backed. Use when preparing a deployment, publishing a package, applying a database or schema migration, changing configuration in a shared environment, cutting a version tag, or writing a rollback plan, so that the exact artifact is verified before it ships, migrations are expand/contract and reversible, a rollback path is defined and tested first, artifacts are pinned and identifiable, and rollout stops on a stated signal instead of hope.
license: MIT
compatibility: Language-agnostic (any deployable service, library, mobile app, or database migration)
metadata:
  author: grfzx0-star
  version: "0.1.0"
---

# Release and Rollback Safety

Treat a release as a one-way door until proven otherwise. Before anything reaches a shared
environment, the artifact must be identifiable, the checks must have passed on that exact
artifact, the migration must be reversible, the rollback must be written down, and the
rollout must have a stop condition. A release without a rollback path is not a release, it
is a bet.

## Core Rules

### 1. Verify the Exact Artifact Being Shipped (P-020)

- Run the full verification suite on the commit or artifact that is actually released —
  not on an earlier commit, not on a local uncommitted tree.
- Record the artifact identity in the report: commit SHA, tag, image digest, build number.
- Quote the command and its output. A check that ran elsewhere or earlier is `NOT VERIFIED`
  for this artifact.
- Confirm the working tree is clean and matches the tagged commit before publishing.
- No release is "ready" on the strength of a green run on a different revision.

See [references/pre-release-checklist.md](references/pre-release-checklist.md).

### 2. Make Migrations Reversible and Expand/Contract (P-021)

- Order every schema or data change as expand → migrate → contract: add the new shape and
  write to both, backfill, switch reads, and only then remove the old shape in a later
  release.
- Never combine a destructive change (drop column, drop table, rewrite data) with the
  release that stops reading the old shape.
- Provide the reverse operation for every forward step, or state explicitly why reversal is
  impossible and what the compensating action is.
- Take a verified backup before any irreversible data change, and record where it lives and
  how it was verified — a backup that was never restored cannot be relied on.
- Test the migration against a copy of realistic data, including the rollback step.

See [references/migration-and-rollback.md](references/migration-and-rollback.md).

### 3. Write the Rollback Plan Before Deploying (P-022)

- State four things before rollout: the trigger that means "roll back", the exact commands
  or procedure, who runs them, and how long it takes to restore service.
- Prefer the fastest reversible step: feature flag off, traffic shift, previous artifact
  redeploy, then forward-fix. Say which one applies and why.
- When the previous artifact cannot be redeployed (irreversible migration, cache or message
  format change), say so up front and define the forward-fix path instead.
- A rollback that has never been executed or rehearsed is marked `NOT VERIFIED`, not assumed
  to work.

See [references/migration-and-rollback.md](references/migration-and-rollback.md).

### 4. Pin and Identify Everything (P-023)

- Pin versions and digests: container image digests over tags, exact dependency versions
  from the lockfile, exact toolchain versions.
- Use immutable, uniquely identifiable release tags; never reuse or move a published tag.
- Keep environment configuration versioned and reviewable; never hand-edit a shared
  environment without recording the previous value so it can be restored.
- Record the artifact version, configuration version, and migration version that were
  combined in this release.

### 5. Roll Out with a Stop Condition (P-024)

- Release in stages (canary, percentage, internal users, one region) where the platform
  allows it, and state the stage order before starting.
- Define the health signals that matter (error rate, latency, saturation, failed jobs) and
  the numeric threshold at which the rollout stops and rolls back.
- Watch the stated signals during the first stage instead of declaring success at deploy
  completion.
- Record the observed values for the first stage in the completion report. If no
  monitoring exists, say so and mark the rollout check `NOT VERIFIED`.

See [references/rollout-and-monitoring.md](references/rollout-and-monitoring.md).

### 6. Stay Inside the Authorization Boundary (P-004)

- Default operating mode is read-only: inspecting pipelines, reading release history, and
  drafting a plan are permitted without asking.
- Deploying, promoting, publishing, tagging, applying migrations, rotating configuration,
  and rolling back require explicit approval for that specific action.
- Approval to deploy is not approval to migrate a shared database; approval to migrate is
  not approval to roll back. Each is requested separately.
- Never run a destructive or irreversible command against a shared environment on the
  strength of a general instruction.

## Mandatory Completion Report

End every release-relevant task with this status block using exactly these five labels:

```
PASS:          <verified release facts + exact command, artifact identity, and observed signal>
FAIL:          <blocking findings + location, symptom, root cause, remediation>
NOT VERIFIED:  <rollback steps, migrations, or checks not executed here + the reason>
BLOCKED:       <work that could not start + the blocker>
NOT APPLICABLE:<checks that do not apply + why>
```

The PASS line must state the artifact identity (commit/tag/digest) and which checks ran on
it. Any rollback or migration that was not executed is `NOT VERIFIED`.

## Additional Resources

- [references/pre-release-checklist.md](references/pre-release-checklist.md) — the gate
  list that runs against the exact artifact before promotion.
- [references/migration-and-rollback.md](references/migration-and-rollback.md) —
  expand/contract steps, reversible migrations, rollback procedure template.
- [references/rollout-and-monitoring.md](references/rollout-and-monitoring.md) — staged
  rollout, health signals, stop thresholds, and post-deploy verification.

## Known Limitations

- This skill governs release procedure and judgement; it does not provide deployment
  infrastructure, feature-flag systems, or monitoring.
- It does not cover the security of the pipeline itself (signing, supply-chain
  attestation) beyond the pinning and identification rule in P-023.
- It assumes a deployment platform with observable artifacts; platforms without staged
  rollout or metrics will score P-024 `NOT VERIFIED` rather than passing.
