# Testing Strategy: Isolation and Minimal Reproduction

## Isolation

External dependencies must sit behind an interface so tests run deterministically without
real I/O.

| Dependency | Isolation approach |
| --- | --- |
| Filesystem | In-memory adapter, or a temp directory torn down per test |
| Network | Stub or fake client injected at the interface boundary |
| System clock | Injected clock; fixed timestamps in tests |
| Randomness | Injected seed, or fixed sequence |
| Environment variables | Explicit fixture; never read the ambient environment in a test |

Rules:

- The production code must not read the ambient dependency directly; it takes the interface.
- Tests must not depend on execution order.
- Tests must not depend on the host machine's locale, timezone, or path separator.

## Determinism

- A test that passes today and fails tomorrow without a code change is `FAIL`, not flaky.
- Never satisfy a race with `sleep`, polling loops with arbitrary timeouts, or blind retries.
- When a failure cannot be reproduced consistently, the defect is likely hidden state or a
  race. Diagnose it, and record the diagnostic with all six P-008 fields.

## Minimal reproduction

When a test fails:

1. Reproduce the failure and capture the output verbatim.
2. Halve the input, or delete one collaborator at a time, until the smallest input that
   still fails is found.
3. Confirm the reduced case fails. Record it.
4. Fix against the reduced case.
5. Re-run the original failing test, then the full scope.

A minimal reproduction is the evidence field of a P-008 diagnostic.

## Test shape

- One behavior per test; the test name states the behavior, not the method name.
- Assert on the observable outcome, not on internal call counts, unless call order is the
  contract.
- Every caught bug gets a regression test that fails before the fix and passes after it.

## Reporting

- `PASS` — the test ran and passed; quote the command and output.
- `FAIL` — the test ran and failed; supply the six-field diagnostic.
- `NOT VERIFIED` — the test could not run here; name the reason.
- `BLOCKED` — the test exists but cannot start; name the dependency.
- `NOT APPLICABLE` — no test applies to this change; state why.
