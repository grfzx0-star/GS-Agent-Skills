# Governance Gates G0–G5

Version: 1.0  
Status: Reference contract — adoption is subject to review and approval.  
Related schemas: [handoff.schema.json](handoff.schema.json) · [gate-record.schema.json](gate-record.schema.json)

## 1. Purpose and operating principles

G0–G5 define a sequential, evidence-backed control flow for engineering work performed by humans, local agents, and hosted agents. A gate is a decision boundary, not a progress label. Work may advance only when the current gate has a recorded decision and its exit criteria are satisfied.

Every handoff and gate record identifies the exact repository, branch, and 40-character commit SHA. Evidence must be attributable to that baseline or to a later explicitly recorded candidate commit.

Core rules:
- Evidence before claims; distinguish observed facts from assumptions.
- READ-ONLY is the default. Writing requires explicit, task-specific authorization.
- Scope is explicit. Never transfer files, configuration, assumptions, or authority across repositories.
- A successful test or CI run is evidence, not permission to merge or release.
- The executor cannot independently approve G4.
- G5 is a human acceptance decision. Merge, release, and deployment each require explicit authorization for that operation.
- Unexecuted checks are NOT VERIFIED, never PASS.

## 2. Roles and separation of duties

| Role | Responsibility | Control |
| --- | --- | --- |
| Requester / Owner | Defines scope, grants or revokes authorization, makes final acceptance decisions | Silence and CI success are not approval |
| Executor | Inspects, plans, implements only authorized paths, runs checks, records evidence | Cannot approve G4 for own change |
| Independent Reviewer | Reviews the exact candidate commit, findings, tests, and CI independently | Must not be the executor |
| Human Approver | Accepts or rejects G5 and explicitly authorizes merge/release/deploy where applicable | Approval is operation- and target-specific |
| CI / Validator | Produces reproducible automated evidence | Cannot expand scope or authorize writes |

A gate record names the executor and reviewer. Schema validation enforces the G4 reviewer role; identity inequality between reviewer and executor must be checked by the consuming validator or review procedure.

## 3. Gate definitions

### G0 — Scope and Authorization
**Objective:** establish the exact target and allowed operations before any state-changing action.

Required evidence:
- Repository identity (owner/name), repository root, remote, current branch, and baseline commit SHA.
- Clean working-tree evidence before branching or editing.
- Explicit in-scope and out-of-scope paths.
- Authorization naming approver, operations, allowed paths, timestamp, and expiry.
- Confirmation that the requested operation is supported by the available environment.

Exit criteria:
- Target repository and baseline are unambiguous.
- Scope is bounded and project-isolated.
- Write lock is READ_ONLY or LOCKED unless an explicit WRITE_AUTHORIZED record is active.
- If the local workspace cannot be inspected, record that prerequisite as NOT VERIFIED; never claim local cleanliness.

### G1 — Evidence and Baseline
**Objective:** establish reproducible facts about the current state.

Required evidence:
- Relevant source, configuration, tests, docs, and CI workflow inspected at the pinned SHA.
- Reproduction steps and outputs for reported defects, where applicable.
- Existing behavior and constraints distinguished from assumptions.
- Evidence locators and SHA-256 digests for retained artifacts where practical.

Exit criteria:
- Claims have traceable evidence.
- Missing or inaccessible evidence is explicitly NOT VERIFIED.
- Implementation does not begin to compensate for missing baseline evidence.

### G2 — Architecture and Risk Review
**Objective:** approve a bounded technical approach before implementation.

Required evidence:
- Proposed design, affected interfaces and files, dependency impact, threat/risk analysis, and rollback path.
- Compatibility and migration implications.
- Test strategy covering positive, negative, and boundary cases.
- Explicitly identified irreversible or destructive operations.

Exit criteria:
- Design satisfies scope and security constraints.
- Risks have mitigations and owners.
- The plan identifies exactly which paths may change.
- G2 approval does not grant write permission; G0 authorization remains controlling.

### G3 — Implementation and Verification
**Objective:** implement the approved design within the authorized write boundary and verify it.

Required evidence:
- Candidate commit SHA and exact changed-file list.
- Tests and checks actually executed, with commands, exit codes, and results.
- Positive and negative validation, including READ_ONLY rejection cases when relevant.
- No unrelated changes; generated files handled only by their documented generator.

Exit criteria:
- Implementation matches the approved design and path allowlist.
- Required checks pass or are accurately classified.
- Any deviation returns to G2 before expanding implementation.
- Write authorization expires or is revoked at the end of its stated scope.

### G4 — Independent Review and CI
**Objective:** independently determine whether the candidate is safe and ready for acceptance.

Required evidence:
- Independent review of the exact candidate commit, not merely the branch name.
- Findings with severity, location, root cause, evidence, reproduction conditions, and recommended resolution.
- CI results tied to the candidate commit and relevant platform/runtime matrix.
- Evidence that blocking review threads are resolved, or a documented reason they are not applicable.

Exit criteria:
- Reviewer is independent of the executor.
- No unresolved blocking findings remain.
- Required CI and tests pass.
- A changed commit invalidates the previous G4 decision unless the reviewer explicitly confirms evidence remains applicable.

On failure, return to G2 when the design or risk model changes; return to G3 for an implementation correction. Repeat G4 against the new commit.

### G5 — Final Acceptance and Handoff
**Objective:** record the human decision and transfer a reproducible, bounded deliverable.

Required evidence:
- G0–G4 records and current candidate commit SHA.
- P-009 five-label completion report.
- Known limitations, residual risks, and NOT VERIFIED items.
- Exact handoff owner and next action.
- Separate, explicit authorization for merge, release, or deployment if requested.

Exit criteria:
- Human approver records ACCEPT or REJECT.
- Acceptance identifies the exact repository and commit SHA.
- No implicit merge, release, or deployment follows from G5 PASS.
- Accepted handoff includes artifacts, verification results, and remaining limitations.

## 4. State transitions

Normal progression: G0 → G1 → G2 → G3 → G4 → G5.

Transitions are fail-closed:
- PASS: may advance to the next gate, subject to required evidence and authorization.
- FAIL: cannot advance; corrective work is required.
- NOT VERIFIED: is not success; obtain evidence or explicitly narrow acceptance scope.
- BLOCKED: stop until the named dependency or authorization is resolved.
- NOT APPLICABLE: requires a written rationale and does not silently satisfy another gate.

A gate cannot be skipped. A later gate cannot retroactively authorize an earlier operation. A change to repository identity, target branch, scope, or candidate commit requires reassessing affected earlier gates.

## 5. Write-lock contract

The write lock is fail-closed:
- READ_ONLY: inspection and analysis only; allowed_write_paths must be empty and authorization must be null.
- LOCKED: no writes; allowed_write_paths must be empty. Use during HOLD, review, or after authorization expiry/revocation.
- WRITE_AUTHORIZED: writing is limited to exact listed paths and operations, under a named authorization with an expiry.

Additional controls:
1. Authorization identifies repository, branch or target, paths, operations, approver, and expiry.
2. File-edit authorization does not authorize commit, push, PR creation, merge, release, or deployment unless listed.
3. Avoid wildcard or repository-wide write paths when a narrower path is possible.
4. Any out-of-scope change is a stop condition. Do not stage or commit it.
5. On expiry, revocation, scope drift, or ambiguous state, revert to LOCKED or READ_ONLY and request renewed authorization.
6. CI, automated agents, and reviewers cannot self-grant write permission.

## 6. Review and rollback loop

Rollback is a controlled return to the last known-good state, not an unreviewed force-push or destructive cleanup.

1. **Detect:** record failure, affected commit/artifact, observed impact, and evidence.
2. **Contain:** stop rollout or state-changing work; set the write lock to LOCKED where appropriate.
3. **Choose return gate:**
   - G4 finding limited to implementation: return to G3.
   - G4 finding invalidating architecture, threat model, or scope: return to G2, and G0 if authorization/scope changed.
   - G5 rejection: return to the gate named in the decision; do not merge or release.
   - Post-acceptance regression: open a new change/handoff pinned to the deployed commit and use the release rollback procedure.
4. **Recover:** apply only an approved rollback or corrective plan; preserve logs and artifacts.
5. **Re-verify:** run required checks against the new candidate commit and repeat independent G4.
6. **Close:** record outcome, residual risk, and P-009 classification. Never erase the failed attempt from the audit trail.

## 7. P-009 completion classification

Every completion report contains all five labels, even when some lists are empty:
- PASS — directly supported by executed checks or observed evidence.
- FAIL — a required criterion was tested and failed.
- NOT VERIFIED — the check was not executed or evidence is insufficient.
- BLOCKED — progress is prevented by a named dependency, missing authorization, or unavailable prerequisite.
- NOT APPLICABLE — the criterion genuinely does not apply, with rationale.

Do not convert NOT VERIFIED or BLOCKED into PASS to make a report appear complete. A report may contain PASS evidence and still have an overall FAIL or BLOCKED status.

## 8. Required records and acceptance

Use [handoff.schema.json](handoff.schema.json) for the transfer contract and [gate-record.schema.json](gate-record.schema.json) for each gate decision. Schema validation checks structure and local constraints. Cross-record rules—matching evidence source_commit_sha to gate commit_sha, ensuring reviewer identity differs from executor identity, checking authorization expiry at execution time, and proving a CI run belongs to the candidate commit—must be enforced by the consuming validator or independent review.

This document is a governance reference. It does not grant authorization to modify this repository or any downstream project.