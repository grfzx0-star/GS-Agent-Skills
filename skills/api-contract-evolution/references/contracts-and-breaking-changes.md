# Contracts and Breaking Changes (P-025, P-026)

A contract is anything another party depends on without reading your source. Classify every
change against it before editing.

## 1. Published surfaces

| Surface | Published by | Typical consumer |
| --- | --- | --- |
| HTTP endpoint, status codes, error shape | route and handler | services, mobile, partners |
| Request / response payload | schema, DTO | callers, SDKs, generated clients |
| GraphQL schema | SDL | web and mobile clients |
| gRPC service and messages | `.proto` | services, generated stubs |
| Event / message schema | registry or topic contract | subscribers, ETL, analytics |
| SDK public symbols | package exports | downstream repositories |
| CLI flags, output, exit codes | the binary | scripts, CI, docs examples |
| File or export format | the writer | imports, backups, other tools |
| Database view / read model | schema | reporting, other services |

## 2. Classification table

| Change | Class | Reasoning |
| --- | --- | --- |
| add optional field with a documented default | additive | old consumers ignore it |
| add new endpoint or new event type | additive | new surface only |
| add new value to an enum | potentially breaking | consumer `switch` may be exhaustive |
| rename a field, parameter, endpoint, or symbol | **breaking** | old name stops resolving |
| remove a field, endpoint, event, or flag | **breaking** | consumer fails |
| optional -> required | **breaking** | existing clients omit it |
| widen accepted input | compatible | accepts everything it accepted before |
| tighten validation on existing input | **breaking** | previously accepted requests now fail |
| change default value | **breaking** | semantics change silently |
| change units, scale, timezone, or sort order | **breaking** | same shape, different meaning |
| change status code or error body shape | **breaking** | error handling branches break |
| change event payload meaning on the same topic | **breaking** | subscribers misread in place |
| remove or deprecate a CLI flag or exit code | **breaking** | scripts fail |

## 3. Working rule

1. Write the baseline: which version you are changing from.
2. Write the classification with the rule that justifies it.
3. If it is breaking, choose **parallel change** (see deprecation-and-versioning.md) or a
   **new major version**. Never ship it in place by renaming it "minor".
4. If classification is genuinely unclear (for example an enum value added to an exhaustive
   consumer), say so and treat it as breaking until a consumer test proves otherwise.

## 4. Shape versus meaning

The dangerous changes are the ones that keep the shape:

- `price` changes from cents to cents-including-tax without changing type or name
- `date` changes from UTC to local time
- `status` keeps its type but flips two of its members
- list order changes from insertion order to id order

A diff of the schema will not show these. Record them explicitly as a semantic change in
the completion report, because no contract test on types will catch them either.

## 5. Report template

```
Contract:      <endpoint | schema | event | flag> <version>
Baseline:      <version or schema revision this compares against>
Consumers:     <known consumers> | unknown: <list, or none recorded>
Change:        <field/endpoint/flag>
Class:         additive | compatible | breaking (<rule>)
Plan:          <parallel change | new major version | deprecation window + date>
Contract test: <command> -> <result>
```
