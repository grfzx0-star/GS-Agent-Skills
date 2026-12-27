# Project Agent Instructions

Copy this file to `<project>/AGENTS.md` and adjust the paths. It is deliberately short:
the detailed procedures live in the skills, not here.

## 1. Default Operating Mode

- Operate in **READ-ONLY** mode by default: inspection, analysis, and plans are permitted
  without asking.
- Require explicit user approval before editing files, installing dependencies, running
  Git write operations (staging, commits, branches, pushes, PR changes), or deploying.
- Approval for one action does not authorize another.

## 2. Establish Scope Before Writing

- Prove where you are: `git rev-parse --show-toplevel`, `git branch --show-current`,
  `git remote -v`; record the output. Stop if the identity is ambiguous.
- List the exact paths in scope before changing anything, and stay inside them.
- Never discard uncommitted work: run `git status --porcelain` before switching branches.

## 3. Active Engineering Skills

Load and follow the matching skill before acting. Skills live in `~/.claude/skills/<name>/`
(Claude Code) or in `skills/<name>/SKILL.md` of the GS-Agent-Skills repository.

- `verification-first-engineering` (P-001–P-009): always verify changes with reproducible
  evidence; report using the five labels `PASS`, `FAIL`, `NOT VERIFIED`, `BLOCKED`,
  `NOT APPLICABLE`.
- `project-isolation` (P-010–P-014): prove repository root, branch, and scope before any
  write, branch switch, or push.
- `secure-engineering-workflows` (P-015–P-019): never expose secrets, validate input at
  trust boundaries, audit dependencies, and keep security checks enabled.
- `release-and-rollback-safety` (P-020–P-024): verify the exact release artifact, use
  reversible migrations, and write the rollback plan before deploying.
- `api-contract-evolution` (P-025–P-029): classify every contract change, enforce a dated
  deprecation window, and prove backward compatibility with consumer tests.

## 4. Verification and Reporting

- Base claims on executed evidence: the exact command and its output, not intent.
- End every task with a status block using exactly those five labels, e.g.:

```
PASS:          <verified behaviour + exact command/evidence>
FAIL:          <unresolved finding + location, symptom, root cause, remediation>
NOT VERIFIED:  <untested path + the reason it could not be checked>
BLOCKED:       <work that could not start + the blocker>
NOT APPLICABLE:<checks that do not apply + why>
```

- An unexecuted check is `NOT VERIFIED`, never `PASS`.

## 5. Security Boundary

- Never print secret values, tokens, or credentials into code, logs, reports, or the chat;
  report a finding by path and line number only.
- Never disable lint, tests, type checks, or TLS verification to make a build or test pass.
- Report only findings supported by evidence, with location, cause, and a concrete fix.
