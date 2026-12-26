# GS-Agent-Skills

A collection of Agent Skills. This repository is a *container*: the skill itself lives under
`skills/<skill-name>/` and that directory name must match the skill's frontmatter `name`.

## Contents

```
GS-Agent-Skills-main/
├── README.md                  this file — repository documentation
├── GOVERNANCE.md              scope, operating mode, acceptance criteria
└── skills/
    └── verification-first-engineering/
        ├── SKILL.md           the skill: frontmatter + instructions
        ├── references/
        │   ├── verification-patterns.md
        │   ├── testing-strategy.md
        │   └── diagnostics-standard.md
        └── evals/
            └── evals.json     5 evaluation scenarios
```

## The skill

**verification-first-engineering** enforces evidence-driven engineering: verification is a
gate, not an afterthought. It defines nine principles, P-001 through P-009, covering
evidence before claims, incremental verification by blast radius, deterministic testing,
structured diagnostics, explicit result classification, and authorization boundaries.

Load it by pointing a compatible agent client at `skills/verification-first-engineering/`.
The frontmatter `name` is `verification-first-engineering`, matching the directory.

### Result classification

Every completion report uses exactly five labels, per P-009:

`PASS` · `FAIL` · `NOT VERIFIED` · `BLOCKED` · `NOT APPLICABLE`

An unexecuted test is never reported as `PASS`.

### Diagnostics

Every diagnostic carries six fields, per P-008: severity, location, root cause, evidence,
reproduction conditions, recommended resolution. See
[references/diagnostics-standard.md](skills/verification-first-engineering/references/diagnostics-standard.md).

## Non-skill documents

- [`GOVERNANCE.md`](GOVERNANCE.md) — repository scope, the read-only default operating
  mode, the blood research policy, and the acceptance criteria a change must meet before it
  is called complete.

## Validation

```bash
# Agent Skills reference validator (Python, via uv)
uvx --from skills-ref agentskills validate skills/verification-first-engineering

# Frontmatter as parsed
uvx --from skills-ref agentskills read-properties skills/verification-first-engineering
```

The same command runs in CI on push and pull request:
`.github/workflows/validate.yml`.

## Current verification status

| Check | Status | Evidence |
| --- | --- | --- |
| `agentskills validate` | PASS | `Valid skill: skills\verification-first-engineering`, exit 0 |
| Directory name matches `name` | PASS | `dir=verification-first-engineering` |
| Frontmatter limits | PASS | name 30/64, description 349/1024, compatibility 60/500 |
| All `references/` links resolve | PASS | 3/3 targets exist |
| `evals/evals.json` parses | PASS | valid JSON, 5 scenarios |
| Eval run recorded (baseline vs. with-skill) | NOT VERIFIED | no agent harness on the authoring host |

## Known limitations

- The eval scenarios exist but have no recorded baseline or with-skill results. Acceptance
  Criterion 6 of `GOVERNANCE.md` is therefore not yet satisfied.
- The skill is language-agnostic and prescribes no tooling; commands in the references are
  placeholders, not runnable scripts.
- The CI workflow validates structure and frontmatter only. It does not run the evals.

## License

MIT.
