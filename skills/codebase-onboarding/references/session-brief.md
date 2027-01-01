# Session Brief Format

Use this structure at the end of a codebase-onboarding pass. Omit irrelevant fields only when their absence is clear; otherwise record `UNKNOWN` or `NOT VERIFIED`.

## 1. Repository identity

- **Repository:** `owner/name` or `UNKNOWN`
- **Local root:** exact path or `NOT AVAILABLE`
- **Remote:** exact URL or `NOT VERIFIED`
- **Branch:** exact branch or `NOT VERIFIED`
- **HEAD:** full or abbreviated commit SHA, with source
- **Default branch:** exact branch or `UNKNOWN`
- **Scope:** explicit repository and paths inspected

## 2. Working state

- Tracked modifications:
- Staged changes:
- Untracked paths:
- Merge/rebase state:
- Inspection source and timestamp/revision:

Never include secret values or contents of unrelated untracked files.

## 3. Governance and authorization

- Applicable instruction files:
- Default operating mode:
- Actions requiring separate authorization:
- Conflicts or unresolved policy questions:

## 4. Architecture and technology map

| Area | Responsibility | Evidence |
| --- | --- | --- |
| Entry points | | |
| Core modules | | |
| Persistence / data | | |
| External boundaries | | |
| Tests and CI | | |
| Build and runtime | | |

Keep the map proportional to the inspected scope.

## 5. Current work

| Item | Status | Evidence | Confidence |
| --- | --- | --- | --- |
| Current branch work | | | |
| Open PRs / issues | | | |
| Project milestone | | | |
| Recent relevant change | | | |

Use `CURRENT`, `DOCUMENTED`, `HISTORICAL`, `INFERRED`, or `UNKNOWN` to distinguish evidence types. A document's date or baseline should be recorded when available.

## 6. Verification

| Check | Documented command / source | Result |
| --- | --- | --- |
| Build | | `NOT RUN` |
| Unit tests | | `NOT RUN` |
| Integration / E2E | | `NOT RUN` |
| Static validation | | `NOT RUN` |
| CI | | Current run link/status, or `NOT VERIFIED` |

Onboarding does not execute these checks. A historical result must retain its original date or commit and must not be presented as a current result.

## 7. Relevant skills and next reading

- Skills selected and why:
- Key files to read next:
- Safest next task:

## 8. Unknowns and risks

List only material unknowns, missing sources, conflicting documentation, and unverified assumptions. State what evidence would resolve each one.

## 9. Session boundary

State explicitly:

- No repository files or Git metadata were changed.
- No dependencies were installed.
- No build, test, or project script was executed.
- The next task awaits the user's instruction and any required task-specific authorization.
