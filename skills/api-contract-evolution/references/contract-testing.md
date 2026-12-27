# Contract Testing (P-028)

A contract that is only described in prose is a claim. A contract test is evidence.

## 1. Consumer-driven contract tests

Layout that works across stacks:

```
contracts/
  <consumer>/            one folder per consumer (web, mobile, partner-x)
    expectations.json    the requests it makes and the responses it requires
    fixtures/            recorded payloads it must keep accepting
  schema/
    orders.v1.json       the published schema per supported version
  deprecations.json      items with sunset dates and measured usage
```

Flow in CI:

1. the consumer test suite runs against the recorded expectations and fails on drift
2. the producer's build validates every response against the schema for each supported
   version
3. the fixtures for each supported version replay against the producer; a failure blocks
   the merge

Quote the command and its output in the completion report.

## 2. What to assert

| Assertion | Catches |
| --- | --- |
| required fields are present and typed | dropped or retyped fields |
| unknown fields are tolerated by the consumer | producer adding a field too strictly handled |
| enum values the consumer switches on | new enum value that breaks an exhaustive switch |
| status codes and error body shape | error-handling branches breaking |
| field meaning fixed by a fixture value | units, timezone, and order changes |
| old-version fixtures still pass | parallel support is real, not intended |

Schema validation catches shape changes. Fixtures with fixed values catch meaning changes.
Run both; neither alone is enough.

## 3. Version coverage

- one fixture set per supported version; a version is "supported" only if its fixture runs
  in CI
- when a version is retired, its fixtures are deleted in the same change that removes it
- a schema change that touches a shared field updates every version fixture in the same
  commit

## 4. CLI and file formats

- CLI: snapshot tests for `--help`, for the exit code of each failure path, and for machine
  readable output when a flag requests it
- File formats: a corpus of previously written files kept in the repository; the reader test
  asserts every file in the corpus still parses

## 5. What cannot be tested here

If the consumer repository is not available in this workspace:

- the consumer-driven contract test is `NOT VERIFIED`
- the producer-side schema validation still runs and is quoted
- naming the consumer explicitly in the report is required; silence is not evidence

## 6. Checklist

- [ ] baseline version recorded
- [ ] change classified and justified
- [ ] schema updated for every supported version it touches
- [ ] consumer fixtures updated or added
- [ ] contract test command executed and its output quoted
- [ ] untestable consumers listed as unknown with the reason
