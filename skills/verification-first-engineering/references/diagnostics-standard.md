# Diagnostics Standard (P-008 / P-009)

## P-008 — Structured Diagnostics

Every relevant diagnostic must identify all six fields:

1. **Severity**
2. **Location**
3. **Root cause**
4. **Evidence**
5. **Reproduction conditions**
6. **Recommended resolution**

### Field definitions

| Field | What it must contain |
| --- | --- |
| Severity | Impact class: Critical, High, Medium, Low — with a one-line justification |
| Location | Exact file path, line number, or symbol. Not a directory, not a file name alone. |
| Root cause | The technical reason the failure occurred. Not a restatement of the symptom. |
| Evidence | Observed error text, assertion mismatch, command output, or byte-level proof |
| Reproduction conditions | Minimal steps or input that trigger the failure, runnable by another person |
| Recommended resolution | The concrete fix, or the next diagnostic step when the cause is unproven |

### Template

```
ID:                       <F-###>
Severity:                 <Critical|High|Medium|Low> — <justification>
Location:                 <path>:<line>  (<symbol>)
Root cause:               <technical cause>
Evidence:                 <verbatim output, mismatch, or measurement>
Reproduction conditions:  <minimal steps>
Recommended resolution:   <concrete fix or next step>
```

### Evidence rules

- Quote the output. A paraphrase of test output is not evidence.
- Include the command that produced the evidence.
- When a claim is contradicted by the artifact, the artifact wins: record the observation and
  state plainly that the finding does not hold.
- Distinguish a defect in the artifact from a defect in the reading pipeline. A display
  encoding artifact is not an edit to the file.

## P-009 — Explicit Result Classification

Use exactly these five labels:

| Label | Meaning |
| --- | --- |
| `PASS` | Verified by an executed command, test output, or static check |
| `FAIL` | Contradicted by evidence; carries a six-field diagnostic |
| `NOT VERIFIED` | Not executed in this environment; state the reason |
| `BLOCKED` | Could not start; name the blocker and what would unblock it |
| `NOT APPLICABLE` | The check does not apply to this change; state why |

### Non-negotiable rules

- Never report an unexecuted test as `PASS`.
- `PASS` requires the exact command or evidence beside it.
- A finding that cannot be checked against a source is `NOT VERIFIED`, not `FAIL`.
- Absence of a defect is not `PASS` unless absence was actually checked.
