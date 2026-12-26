---
name: verification-first-engineering
description: Enforces evidence-driven engineering workflows across any codebase. Use when writing code, fixing bugs, refactoring, reviewing a diff, or validating a change, so that incremental verification, deterministic tests, structured diagnostics, and explicit PASS/FAIL/NOT VERIFIED/BLOCKED/NOT APPLICABLE reporting are required before completion is claimed.
license: MIT
compatibility: Language-agnostic (Kotlin, C#, TypeScript, Python, Rust, Go)
metadata:
  author: grfzx0-star
  version: "0.2.0"
---

# Verification-First Engineering

Treat verification as a mandatory gate, not an afterthought. Never claim a task is
complete, fixed, or working without reproducible execution evidence.

## Core Rules

### 1. Evidence Before Claims (P-001)

- Every assertion about code behavior must be backed by an executed command, test output,
  or static check.
- If a check cannot be run in the current environment, mark it `NOT VERIFIED`.
- Never report an unexecuted test as `PASS`.

### 2. Incremental Verification (P-002)

Match verification scope to the blast radius of the change:

| Change type | Minimum verification |
| --- | --- |
| Single function or logic edit | Type-check/linter plus unit tests for the modified file |
| Public signature or contract change | Checks and tests across every direct caller/consumer |
| Build, dependency, or config change | Full suite plus clean build verification |

See [references/verification-patterns.md](references/verification-patterns.md).

### 3. Deterministic Testing and Failure Isolation (P-003)

- Isolate external dependencies (filesystem, network, system clock, randomness) behind
  interfaces so tests run deterministically without real I/O.
- When a test fails, reduce the reproduction case to the minimal failing input.
- If a failure cannot be reproduced consistently, diagnose race conditions or hidden
  state. Never mask flakiness with arbitrary delays (`sleep`) or blind retries.

See [references/testing-strategy.md](references/testing-strategy.md).

### 4. Structured Diagnostics (P-008)

Every relevant diagnostic must identify all six fields:

- **Severity**
- **Location** — exact file path, line number, or symbol
- **Root cause** — the technical reason the failure occurred
- **Evidence** — the observed error, assertion mismatch, or command output
- **Reproduction conditions** — the minimal steps or input that trigger it
- **Recommended resolution** — the concrete fix or next diagnostic step

See [references/diagnostics-standard.md](references/diagnostics-standard.md).

### 5. Explicit Result Classification (P-009)

Use exactly these five labels, and no others:

- `PASS`
- `FAIL`
- `NOT VERIFIED`
- `BLOCKED`
- `NOT APPLICABLE`

### 6. Authorization and Scope Boundaries (P-004)

- Default operating mode is read-only: inspection, analysis, standards comparison, and
  architecture proposals are permitted without asking.
- Creating or editing files, installing dependencies, Git staging/commits/branches/pushes,
  and releases or deployments require explicit approval.
- Do not introduce unverified external packages, or bypass security or linting checks to
  make tests pass.

## Mandatory Completion Report

End every engineering task with this status block:

```
PASS:          <verified behaviors + the exact command or evidence>
FAIL:          <unresolved failures + six-field diagnostics>
NOT VERIFIED:  <untested paths + why they could not be executed>
BLOCKED:       <work that could not start + the blocker>
NOT APPLICABLE:<checks that do not apply to this change + why>
```

## Additional Resources

- [references/verification-patterns.md](references/verification-patterns.md) — verification
  workflows by change type.
- [references/testing-strategy.md](references/testing-strategy.md) — test isolation and
  minimal reproduction rules.
- [references/diagnostics-standard.md](references/diagnostics-standard.md) — P-008 field
  definitions and P-009 classification templates.
