# Deprecation and Versioning (P-027, P-029)

## 1. Parallel change (the expansion step for contracts)

Ship a breaking change in four steps; each step is a separate release:

| Step | Producer | Consumer | Rollback |
| --- | --- | --- | --- |
| 1. Add | add the new shape next to the old one | unchanged | remove the new shape |
| 2. Fill | populate both shapes | unchanged | stop filling the new shape |
| 3. Migrate | mark the old shape deprecated, keep both | switch to the new shape | consumer flips back |
| 4. Remove | stop emitting the old shape | already migrated | restore from backup / redeploy |

Rules:

- Never let step 4 ship in the same release as step 1. The migration step must be observed
  (usage metric) before removal.
- The old shape must remain **correct** throughout steps 1 to 3: dual-writing is only
  useful if the old side is still accurate.
- For events, the safe form of step 1 is a new schema version on a new topic, or a
  dual-published message with a `schema_version` field the subscriber can read.

## 2. Versioning schemes

| Scheme | Where | When it fits |
| --- | --- | --- |
| path version (`/v2/orders`) | URL | public HTTP APIs with many consumers |
| header version (`Accept: application/vnd.x+json; v=2`) | header | same, less visible |
| schema version field (`schema_version: 2`) | payload / registry | events and messages |
| major version (`2.x`) | package / CLI | SDKs, libraries, binaries |
| no version, additive only | anywhere | internal service where the rule is enforced by contract tests |

State the scheme in the contract documentation and use one scheme per surface. A second
silent scheme ("v2" only in a header that nothing reads) is worse than none.

## 3. Deprecation notice

A deprecation notice states all six items:

```
Item:        <endpoint/field/flag/symbol> (contract <id> <version>)
Deprecated:  <date>
Replacement: <new endpoint/field/symbol> (see migration steps)
Migration:   <1–3 concrete steps for the consumer>
Sunset:      <date> — removal happens only after measured usage reaches zero
Signal:      <Deprecation header | @deprecated | schema marker | release note>
```

- A deprecation without a sunset date is not a deprecation, it is a comment.
- Mark it in the contract surface itself where the platform supports it (HTTP `Deprecation`
  and `Sunset` headers, `@deprecated` in GraphQL/SDL, schema `deprecated` flag).
- Keep the migration steps short enough to paste into the consumer's changelog.

## 4. Measuring before sunset

1. Count usage of the deprecated path per consumer: request logs, a metric, or a schema
   registry subscriber list. Seconds of query beats a guess.
2. Publish the count in the deprecation record. If usage is not zero at the sunset date,
   either extend the window or obtain explicit approval to break the remaining caller.
3. Do not silently break a caller whose usage cannot be measured; mark it unknown and treat
   the sunset as `NOT VERIFIED`.

## 5. What counts as a version bump

- additive change on an existing version: no bump, document the new field
- breaking change: new major or new version, no exceptions
- deprecation only: no bump, but a dated notice

## 6. Retiring an old version

Standing prerequisite for retiring any old version:

- its replacement has been live for the whole deprecation window
- measured usage of the old version is zero, or the remainder was approved to break
- the contract test fixtures for the old version are removed in the same change
- the release note states what was removed and on what date
