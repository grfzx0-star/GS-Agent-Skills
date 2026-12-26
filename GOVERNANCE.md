# Governance

Scope, operating mode, and acceptance rules for this skill repository.

## 1. Core Engineering Principles

Every rule in this repository is an instance of nine principles, P-001 through P-009:

| ID | Principle | Where enforced |
| --- | --- | --- |
| P-001 | Evidence before claims | `SKILL.md` Rule 1 |
| P-002 | Incremental verification by blast radius | `SKILL.md` Rule 2 · `references/verification-patterns.md` |
| P-003 | Deterministic testing and failure isolation | `SKILL.md` Rule 3 · `references/testing-strategy.md` |
| P-004 | Authorization and scope boundaries | `SKILL.md` Rule 6 |
| P-005 | Prohibition on unverified external packages | `SKILL.md` Rule 6 |
| P-006 | No bypassing security or linting checks | `SKILL.md` Rule 6 |
| P-007 | Reproducible reporting | `SKILL.md` "Mandatory Completion Report" |
| P-008 | Structured diagnostics — six fields | `references/diagnostics-standard.md` |
| P-009 | Explicit result classification — five labels | `references/diagnostics-standard.md` |

P-005 through P-007 are consolidated into Rule 6 of `SKILL.md`; P-004 and P-006 share the
authorization clause. The authoritative wording for P-008 and P-009 lives in
`references/diagnostics-standard.md`.

## 2. Default Operating Mode: READ-ONLY

Default mode is **read-only**. Permitted without asking:

- Inspection and analysis
- Standards comparison
- Architecture proposals

Prohibited without explicit approval:

- Creating or editing files
- Installing dependencies
- Git staging, commits, branches, or pushes
- Releases or deployments

Approval is specific to the action requested. Approval for one file edit is not approval for
a dependency install.

## 3. Blood Research Policy

Research reference only — `anomalyco/blood/tree/dev`.

- This source is a research reference and is **never** a production dependency.
- Claims about its behavior must be verified against actual source files, citing exact paths
  and revisions.
- Documented functionality must be kept separate from assumptions. An assumption must be
  labelled as one and must not be presented as a documented behavior.
- When the source and a claim disagree, the source wins.

## 4. Acceptance Criteria

A change to this repository is accepted only when all of the following hold:

1. **Standards compliance** — the layout and frontmatter satisfy the Agent Skills
   specification: `SKILL.md` present, `name` matches the parent directory, all frontmatter
   fields within their length limits.
2. **Scope and triggers** — the `description` states both what the skill does and when to
   use it, and carries enough keywords to trigger on the right tasks.
3. **Actionable instructions** — every rule names a concrete action or check, not a
   sentiment.
4. **Evidence-backed references** — every link resolves to a file that exists; every claim
   about an artifact is backed by an observed measurement.
5. **Safety and authorization boundaries** — the read-only default and the approval
   requirement are stated in the skill itself, not only here.
6. **Evals** — `evals/evals.json` scenarios exist, and results are recorded alongside them.
7. **Documented limitations** — what the skill does not cover is stated.
8. **Final review** — a review pass over the above, before the change is called complete.

## 5. Final Governance Rule

No change is complete until every acceptance criterion above is either satisfied with
evidence or explicitly marked with a P-009 label explaining why it was not. An unexecuted
criterion is `NOT VERIFIED`, never `PASS`.
