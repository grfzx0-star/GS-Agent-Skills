# Verification Patterns

Verification scope must match the blast radius of the change. Do not shrink it to the file
you happened to touch, and do not skip it because the change "looks small".

## By change type

### 1. Single function or logic edit

Blast radius: the containing module.

Minimum checks:

- Type-check or linter pass for the modified file
- Unit tests for the modified file

```
<typecheck> <path>
<test runner> <path/to/test_file>
```

Exit non-zero from either command → `FAIL`, with a six-field diagnostic.

### 2. Public signature, contract, or schema change

Blast radius: every direct caller and consumer.

Minimum checks:

- Checks and tests for every direct caller
- Contract tests, or golden-file/snapshot tests where they exist
- A search for all call sites, recorded as evidence

```
<search for symbol across the repo>
<test runner> <each affected suite>
```

An unmodified caller of a changed signature is a `FAIL` even when no test fails, because the
caller was never exercised.

### 3. Build, dependency, or configuration change

Blast radius: the whole project.

Minimum checks:

- Full test suite
- Clean build from scratch (remove build output first — stale artifacts hide breakage)
- Lockfile diff reviewed and recorded

```
<clean>
<build>
<full test suite>
```

Never add a dependency to make a test pass without recording why the dependency is
trusted and what it resolves.

## Recording patterns

- Record the exact command, not a description of it.
- Record the exit code.
- Paste the relevant output verbatim; trim only irrelevant noise, and say that you trimmed.
- If a check cannot run in this environment, mark `NOT VERIFIED` and name the reason.

## Failure handling

1. Reduce the failing input to the smallest case that still fails.
2. Confirm the reduction still fails, then fix against the minimal case.
3. Re-run the full scope check, not only the minimal case.
4. If the failure stops reproducing, look for hidden state or a race. Do not add a delay and
   declare it fixed.

## Anti-patterns

| Anti-pattern | Why it fails |
| --- | --- |
| Running only the happy path | Leaves the failure mode unproven |
| Declaring `PASS` from reading the code | Reading is not execution |
| Skipping the clean build after a config change | Incremental caches mask breakage |
| Re-running a flaky test until it passes | Masks a race instead of diagnosing it |
