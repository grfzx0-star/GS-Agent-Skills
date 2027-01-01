# Repository Agent Instructions

![Agent Instructions](https://img.shields.io/badge/agent-instructions-blue)
![Governance](https://img.shields.io/badge/governance-evidence--first-2ea44f)
![Default Mode](https://img.shields.io/badge/default_mode-READ--ONLY-lightgrey)

These instructions apply to AI coding agents and automated assistants working in this
repository. They complement `GOVERNANCE.md`; they do not replace the repository's
Agent Skills.

## 1. Establish Repository Scope

Before any operation that can change repository state:

- Confirm the repository is `grfzx0-star/GS-Agent-Skills`.
- Confirm the repository root, current branch, and remote using the available Git
  metadata or commands.
- Identify the exact files and directories in scope.
- Inspect the current state of every file before proposing or applying a change.
- Stop if the repository identity, branch, or requested scope is ambiguous.

Never transfer assumptions, files, dependencies, or configuration from another project.

## 2. Default to Read-Only

Without explicit, task-specific authorization, agents may inspect, analyze, review,
compare standards, and propose changes.

Do not create or edit files, install dependencies, stage or commit changes, create or
switch branches, push, merge, delete, release, or deploy unless the user explicitly
authorizes that specific operation.

Authorization for one operation does not authorize another. Do not interpret a request
for review as permission to fix findings.

## 3. Apply Repository Skills

Load and follow the relevant skill before performing matching work:

- `verification-first-engineering` for implementation, debugging, refactoring, review,
  and verification.
- `codebase-onboarding` at the start of a new coding session or after a repository-context switch, before task work; onboarding is inspection-only and never authorizes implementation.
- `project-isolation` before repository, branch, worktree, staging, commit, push,
  dependency, or parallel-agent operations.
- `secure-engineering-workflows` for secrets, sensitive data, input validation,
  dependencies, authentication, and security-relevant changes.
- `release-and-rollback-safety` before deploying, publishing, tagging, applying a
  migration, or changing configuration in a shared environment.
- `api-contract-evolution` when changing a published API, payload, event schema, SDK
  surface, CLI flag, or file format, or when deprecating or versioning a contract.

Use the instructions and references in each skill as the detailed source of practice.
Do not duplicate their full procedures here.

This repository also ships a deterministic local router:

- `node tools/resolve-skills.mjs --text "<task>"` suggests which skills apply. It is
  advisory only: a suggestion is never authorization, and the router never edits files.
- Routing metadata lives in `skills/<name>/routing.json`, never in `SKILL.md`. Do not add
  custom top-level frontmatter fields; the Agent Skills validator rejects them.
- `node tools/build-index.mjs --check` must exit 0 before committing a change that touches
  a skill or routing metadata.

## 4. Engineering and Review Requirements

- Base claims on the actual repository state and relevant changed code.
- Review the surrounding implementation, callers, contracts, and configuration where
  needed to establish impact.
- Prioritize correctness, security, reliability, maintainability, and regression risk.
- Report only actionable findings supported by evidence.
- For each finding, provide severity, exact location, root cause, impact, and a concrete
  remediation.
- Do not invent test results, runtime behavior, vulnerabilities, or repository facts.
- Do not make unrelated cleanup or scope-expanding changes.

## 5. Verification and Reporting

Choose verification proportional to the change's blast radius. Prefer deterministic,
project-native checks and preserve existing security and build controls.

Clearly distinguish executed checks from checks that were not run. An unexecuted check
must never be reported as passing.

Use exactly these result labels in completion reports:

- `PASS`
- `FAIL`
- `NOT VERIFIED`
- `BLOCKED`
- `NOT APPLICABLE`

For diagnostics, follow the six-field standard in
`skills/verification-first-engineering/references/diagnostics-standard.md`:
severity, location, root cause, evidence, reproduction conditions, and recommended
resolution.

## 6. Documentation and Repository Integrity

- Keep documentation consistent with the implementation and observed evidence.
- Preserve the Agent Skills directory/name/frontmatter contract.
- Keep `evals/routing-evals.json` and `evals/routing-heldout.json` separate: the held-out
  suite is a measurement, so never edit `routing.json` to make a held-out case pass.
- Do not edit generated files manually when the repository provides a generator.
- Do not claim CI, validation, or evaluation success without current evidence.
- Keep changes narrowly scoped to the user's authorized request.

## 7. Security Boundary

Follow `SECURITY.md` and `skills/secure-engineering-workflows/` for security-sensitive
work. Never place secrets or sensitive values in source, logs, examples, commits, or
review output. Security testing must remain within explicitly authorized systems and
scope.

## 8. Completion Report

At the end of an authorized engineering task, report:

1. Exact files changed.
2. What changed and why.
3. Commands/checks actually executed and their results.
4. Any `FAIL`, `NOT VERIFIED`, or `BLOCKED` items.
5. Remaining risks or follow-up work.

Do not claim completion beyond the evidence available.
