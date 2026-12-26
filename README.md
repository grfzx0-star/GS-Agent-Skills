---
name: verification-first-engineering
description: Enforces evidence-driven engineering workflows across any codebase. Use when writing code, fixing bugs, refactoring, or validating changes to require incremental verification, deterministic testing, structured diagnostics, and explicit PASS/FAIL/NOT VERIFIED reporting before claiming completion.
license: MIT
compatibility: Language-agnostic (Kotlin, C#, TypeScript, Python, Rust, Go)
metadata:
  author: grfzx0-star
  version: "0.1.0"
---

# Verification-First Engineering

Treat verification as a mandatory gate, not an afterthought. Never claim a task is complete, fixed, or working without reproducible execution evidence.

## Core Rules

1. **Evidence Before Claims**
   - Every assertion about code behavior must be backed by an executed command, test output, or static check.
   - If a check cannot be run in the current environment, explicitly mark it as `NOT VERIFIED`.

2. **Incremental Verification**
   - Match verification scope to the blast radius of the change:
     - *Single function/logic edit:* Run type-check/linter and unit tests for the modified file.
     - *Public signature/contract change:* Run checks and tests across all direct callers/consumers.
     - *Build/dependency/config change:* Run full suite and clean build verification.

3. **Deterministic Testing & Failure Isolation**
   - Isolate external dependencies (filesystem, network, system clock, randomness) behind interfaces so tests run deterministically without real I/O.
   - When a test fails, reduce the reproduction case to the minimal failing input.
   - If a failure cannot be reproduced consistently, diagnose race conditions or hidden state—never mask flakiness with arbitrary delays (`sleep`) or blind retries.

4. **Structured Diagnostics**
   - Report errors and failures with four required fields:
     - **Location:** Exact file path, line number, or symbol.
     - **Symptom:** Actual observed error or assertion mismatch.
     - **Root Cause:** Technical reason the failure occurred.
     - **Remediation:** Concrete fix or next diagnostic step.

5. **Authorization & Scope Boundaries**
   - Do not modify files, dependencies, or repository history outside the explicitly authorized scope.
   - Do not introduce unverified external packages or bypass security/linting checks to make tests pass.

## Mandatory Completion Report

End every engineering task with a structured status block:

- **PASS:** [List verified behaviors + exact command/evidence]
- **FAIL:** [List unresolved failures + structured diagnostics]
- **NOT VERIFIED:** [List untested paths + reason]

## Additional Resources

- For step-by-step verification workflows by change type, see [references/verification-patterns.md](references/verification-patterns.md)
- For test isolation and minimal reproduction rules, see [references/testing-strategy.md](references/testing-strategy.md)
- For error reporting templates, see [references/diagnostics-standard.md](references/diagnostics-standard.md)
