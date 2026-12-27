---
name: api-contract-evolution
description: Changes published interfaces without breaking their consumers. Use when modifying an API endpoint, request or response payload, event or message schema, database view, SDK surface, CLI flag, or file format, or when announcing a deprecation, versioning a contract, or writing contract tests, so that breaking changes are classified and staged, old and new shapes coexist while consumers migrate, deprecations carry a dated window with a migration path, and consumer-driven contract tests run in CI.
license: MIT
compatibility: Language-agnostic (HTTP/REST, GraphQL, gRPC, event schemas, CLI, file formats)
metadata:
  author: grfzx0-star
  version: "0.1.0"
---

# API Contract Evolution

A published contract is a promise to consumers you cannot see. Treat every change to one as
a compatibility decision made before the edit, not a judgement call made when something
breaks. Compatibility is a gate, not a style preference.

## Core Rules

### 1. Identify the Published Surface and Its Consumers (P-025)

- Before editing, write down what is published and to whom: endpoint and payload schema,
  event topic and schema, SDK public symbols, CLI flags and exit codes, file formats, and
  database views other services read.
- Record the consumers: other services, mobile clients, partner integrations, exports,
  saved files, and public docs. Unknown consumers are assumed to exist and are listed as
  unknown rather than ignored.
- Pin the contract version this change is relative to (schema revision, API version,
  package version) so "breaking" is a statement about a known baseline.

See [references/contracts-and-breaking-changes.md](references/contracts-and-breaking-changes.md).

### 2. Classify the Change Before Making It (P-026)

- State whether the change is **additive**, **compatible**, or **breaking**, with the rule
  that made it so, before any edit.
- Breaking by default: removing or renaming a field, parameter, endpoint, event, or symbol;
  narrowing a type; making an optional field required; changing a default; changing units,
  timezone, sort order, status codes, or error shapes; tightening validation on existing
  input; changing meaning while keeping the shape.
- Additive by default: a new optional field with a documented default, a new endpoint, a
  new event type under a new schema version, a new optional request parameter.
- If a change is breaking, do not ship it in place. Use the parallel-change pattern in rule
  5 or a new major version, and say which one and why.

See [references/contracts-and-breaking-changes.md](references/contracts-and-breaking-changes.md).

### 3. Deprecate with a Dated Window and a Migration Path (P-027)

- Announce before removing: state what is deprecated, what replaces it, the migration
  steps, and a sunset date. A deprecation without a date is not a deprecation.
- Keep the deprecated shape working during the window; return the replacement alongside it
  rather than changing it under the consumer.
- Measure usage of the deprecated path (log counts or an explicit metric) before sunset;
  sunset only when the measured usage is zero or explicitly waived with approval.
- Signal deprecation in the contract itself where the platform supports it (deprecation
  headers, `@deprecated` annotations, schema markers), not only in release notes.

See [references/deprecation-and-versioning.md](references/deprecation-and-versioning.md).

### 4. Test the Contract from the Consumer Side (P-028)

- Consumer-driven contract tests run in CI: the consumer's expectations are recorded as
  fixtures or contract files and replayed against the producer's build.
- Every schema change updates the shared schema file and the fixtures in the same change;
  a producer build that fails a consumer contract is a failing build.
- For versioned contracts, keep one fixture per supported version so parallel support is
  proven by execution, not by intent.
- Quote the contract-test command and its output in the report. If the contract test cannot
  run here, mark it `NOT VERIFIED` and say why.

See [references/contract-testing.md](references/contract-testing.md).

### 5. Roll Compatibility Out by Parallel Change (P-029)

- Sequence a breaking change in four steps: **add** the new shape, **fill** it alongside
  the old one, **migrate** consumers (measured), then **remove** the old shape in a later
  release after the usage metric reaches zero.
- Support both versions simultaneously while consumers migrate; never cut over the
  producer and break the consumer in the same release.
- For events, publish both schema versions during migration or publish only the new one to
  a new topic; never reinterpret an existing topic's payload in place.
- For HTTP APIs, prefer an additive field or a new versioned route over altering the
  meaning of an existing one. A version in the path is a promise; a silent change is a
  broken consumer.

See [references/deprecation-and-versioning.md](references/deprecation-and-versioning.md).

### 6. Stay Inside the Authorization Boundary (P-004)

- Default operating mode is read-only: reading a schema, diffing a contract, and drafting a
  migration plan are permitted without asking.
- Editing the contract, regenerating fixtures, publishing a new version, or removing the
  old shape requires explicit approval for that action.
- Approval to add a field is not approval to remove a field or to sunset a version; each is
  requested separately.

## Mandatory Completion Report

End every contract-relevant task with this status block using exactly these five labels:

```
PASS:          <verified contract facts + classification, consumers recorded, contract-test command and output>
FAIL:          <breaking change shipped in place, unverified consumer, or missing deprecation + location/symptom/cause/fix>
NOT VERIFIED:  <contract tests or consumer usage that could not be checked here + the reason>
BLOCKED:       <work that could not start + the blocker>
NOT APPLICABLE:<checks that do not apply + why>
```

The PASS line must state the contract identity (endpoint/schema/version), the change
classification, and the contract-test evidence. A contract test that was not executed is
`NOT VERIFIED`, not `PASS`.

## Additional Resources

- [references/contracts-and-breaking-changes.md](references/contracts-and-breaking-changes.md) —
  compatibility rules per change type, additive versus breaking classification.
- [references/deprecation-and-versioning.md](references/deprecation-and-versioning.md) —
  versioning schemes, parallel change, deprecation window and sunset criteria.
- [references/contract-testing.md](references/contract-testing.md) — consumer-driven
  contract tests, fixture layout, CI wiring.

## Known Limitations

- This skill governs compatibility judgement and contract testing; it does not provide a
  schema registry, API gateway, or code generation tooling.
- It does not cover internal-only contracts whose only consumer is the same module, where
  a plain refactor is enough.
- A consumer whose expectations are never recorded cannot be regression-tested here; it is
  recorded as an unknown consumer rather than assumed safe.
