# Security Policy

![Security Policy](https://img.shields.io/badge/security-policy-critical)
![Review Standard](https://img.shields.io/badge/review-evidence--based-blue)
![Disclosure](https://img.shields.io/badge/disclosure-coordinated-success)

## 1. Scope

This policy covers security issues in the source code, documentation, tooling, workflows,
and configuration maintained in this repository.

The repository contains reusable Agent Skills and engineering guidance. It is not, by
itself, a security boundary or an enforcement mechanism. Following a skill does not
replace application-specific threat modelling, testing, or a professional security
assessment.

## 2. Reporting a Vulnerability

Please do not publish exploitable details, credentials, personal data, or proof-of-concept
material for an unpatched vulnerability in a public issue or pull request.

Use GitHub's **Private vulnerability reporting** for this repository if it is enabled.
Otherwise, contact the repository maintainer through a private GitHub communication
channel and provide enough information to reproduce and assess the issue safely.

A useful report includes:

- A concise description and affected repository path or component.
- The potential security impact and realistic attack prerequisites.
- Affected commit, tag, or revision, if known.
- Minimal reproduction steps or a proof of concept that does not expose real data or
  harm third-party systems.
- Any suggested mitigation.

Do not include live secrets, tokens, passwords, private keys, or personal data. Redact
sensitive values before submitting evidence.

## 3. Handling and Disclosure

- Reports should be handled privately while the issue is being investigated and
  remediated.
- The maintainer should validate the report against the affected source and determine
  impact before publishing conclusions.
- Coordinated disclosure should allow a reasonable remediation period before public
  disclosure.
- Do not promise a response time, severity, bounty, or remediation deadline unless the
  maintainer has explicitly established one.
- Public disclosure should avoid details that would unnecessarily enable exploitation
  while affected users remain at risk.

## 4. Security Review Baseline

Security reviews should consider, where applicable:

- **Secrets and credentials:** accidental exposure in source, examples, logs, artifacts,
  commits, or saved state.
- **Authentication and authorization:** missing checks, privilege escalation, insecure
  defaults, and trust in client-side-only enforcement.
- **Input and output handling:** validation at trust boundaries, injection, unsafe
  deserialization, path traversal, and output encoding.
- **Data protection:** unnecessary collection, disclosure, persistence, or logging of
  sensitive data.
- **Dependencies and supply chain:** package identity, provenance, versions, integrity,
  lockfiles, and known vulnerabilities.
- **Build and CI security:** unsafe workflow permissions, untrusted input handling,
  exposed secrets, and disabled security controls.
- **Filesystem and process boundaries:** unsafe paths, command construction, permissions,
  and unintended execution.
- **Documentation and examples:** insecure copy-paste guidance or misleading security
  claims.

Apply only checks relevant to the actual component and its threat model. Do not report
speculative weaknesses as confirmed vulnerabilities.

## 5. Authorized Testing Only

Security testing must be limited to systems, accounts, repositories, and environments
owned by the user or covered by explicit authorization.

Default to source review, local fixtures, mocks, and isolated test environments. Do not
perform scanning, exploitation, credential testing, denial-of-service testing, or other
active tests against third-party or production systems without explicit written
authorization and a defined scope.

Do not weaken TLS, authentication, authorization, integrity checks, lint rules, or other
security controls to make a test pass.

## 6. Severity and Evidence

Classify confirmed findings as **Critical**, **High**, **Medium**, or **Low**, based on
the demonstrated impact and exploitability. Use **Informational** only for observations
that are not security vulnerabilities.

Every actionable finding should include:

1. Severity and affected component.
2. Exact file and line, or another precise affected location.
3. Root cause and required preconditions.
4. Evidence supporting the finding.
5. Concrete security impact.
6. Recommended remediation.

Clearly distinguish confirmed findings from hypotheses and unverified concerns. Never
include the secret value itself in a report; identify its location and recommend
containment and rotation where appropriate.

## 7. Repository Guidance

Follow these repository documents and skills alongside this policy:

- `GOVERNANCE.md` — repository scope, authorization, and acceptance criteria.
- `AGENTS.md` — agent operating and reporting instructions.
- `skills/secure-engineering-workflows/` — secure engineering practices.
- `skills/verification-first-engineering/` — evidence and diagnostic requirements.
- `skills/project-isolation/` — repository and operation boundaries.

This policy does not replace platform-specific security guidance or the security
requirements of projects that consume these skills.
