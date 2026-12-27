---
name: secure-engineering-workflows
description: Applies secure engineering practices while writing, reviewing, or running code. Use when handling secrets, credentials, user input, clipboard or saved-state data, authentication, network services, files, dependencies, or build configuration, so that secrets never enter code, logs, or saved state, sensitive data is handled by secure defaults, external dependencies are audited, and security checks are never disabled to make a build pass.
license: MIT
compatibility: Language-agnostic (any codebase, any stack)
metadata:
  author: grfzx0-star
  version: "0.1.0"
---

# Secure Engineering Workflows

Security is a property of the whole change, not a final checklist. Keep secrets out of
artifacts, handle sensitive data with secure defaults, audit dependencies before adding
them, and never weaken a security control to make something pass. Security claims require
the same evidence as any other claim.

## Core Rules

### 1. Never Leak Secrets or Sensitive Data (P-015)

- Never write real credentials, API keys, tokens, private keys, passwords, or personal data
  into source files, tests, examples, commit messages, issue text, logs, or saved state.
- Read secrets from environment variables or a secret manager at runtime; when a value must
  appear in an example, use an unmistakable placeholder such as `<API_KEY>` or `<REDACTED>`.
- Redact sensitive fields before logging; never log full request bodies, headers, cookies, or
  credentials.
- Keep sensitive values out of saved instance state, crash reports, analytics, and error
  messages.
- If a secret is discovered in the repository, report the exact path and line, do not copy
  the value into the response, and recommend rotation.

See [references/secrets-and-data-hygiene.md](references/secrets-and-data-hygiene.md).

### 2. Handle Sensitive Data with Secure Defaults (P-016)

- Treat clipboard, saved state, logs, temp files, and backups as data sinks: anything
  written there may leak or persist beyond the process.
- Mark clipboard clips that contain sensitive data as sensitive where the platform supports
  it, and clear them automatically after a short timeout.
- Keep sensitive input masked by default; provide an explicit reveal control instead of
  showing it in plain text.
- Do not persist secrets in `savedInstanceState`, preferences, caches, or URL query strings;
  keep them in memory only.
- Fail closed on unexpected conditions; deny access rather than grant it.

See [references/secrets-and-data-hygiene.md](references/secrets-and-data-hygiene.md).

### 3. Validate Untrusted Input at the Boundary (P-017)

- Validate type, length, range, and allow-listed values at every trust boundary before use.
- Use parameterized queries or equivalent escaping for databases; never concatenate
  user-controlled values into query, shell, or command strings.
- Use safe APIs for paths, URLs, and deserialization; reject traversal, absolute paths, and
  unexpected schemes.
- Authentication and authorization checks live on the server side, not only in the client.
- Return generic errors to clients and log details safely without secrets.

### 4. Audit Dependencies Before Adding Them (P-018)

- Prefer existing, maintained dependencies from the project's official registry; do not add
  a package from an unverified URL or paste arbitrary install commands.
- Check the package name and version against the official registry; pin versions or
  lockfiles as the project already does.
- Install into project-local environments (virtualenv, `node_modules`, Gradle wrapper,
  SDK manager), not global ones, unless the user explicitly approves.
- Never disable integrity checks, lockfiles, or dependency verification to make a build
  pass; report any new dependency and its purpose in the completion report.

See [references/dependency-and-build-hardening.md](references/dependency-and-build-hardening.md).

### 5. Never Disable Security Checks or Hardening (P-019)

- Never weaken or bypass security controls to make a build, lint, or test pass: no
  disabling TLS verification, certificate pinning, CORS, CSRF, auth checks, lint rules,
  ProGuard/R8 rules, strict mode, or permission checks.
- Do not suppress security warnings globally (for example `@Suppress` on a security lint,
  `//noinspection`, or blanket lint baseline edits) to hide a real finding.
- Do not use deprecated or weak cryptography (MD5/SHA-1, ECB, static IVs) or custom crypto;
  use vetted standard libraries with current parameters and secure random sources.
- If a check blocks the work, report the finding with its location and ask how to fix the
  root cause instead of skipping the check.

See [references/dependency-and-build-hardening.md](references/dependency-and-build-hardening.md).

### 6. Respect Authorization and Read-Only Default (P-004)

- Default operating mode is read-only: inspection, analysis, and plans are permitted
  without asking.
- Creating or editing files, installing dependencies, mutating Git operations (staging,
  commits, branches, pushes, PR changes, deletions), and releases require explicit
  approval; approval for one action does not cover another. Read-only Git inspection
  (`status`, `diff`, `log`, `show`, `rev-parse`) stays permitted.
- Security testing against systems you do not own requires explicit written authorization
  and a defined scope; default to local fixtures, mocks, or sandboxes.
- Never weaken controls in shared environments to make a test pass; document any local-only
  exception.

## Mandatory Completion Report

End every security-relevant task with this status block using exactly these five labels:

```
PASS:          <verified security behaviors + the exact command or evidence>
FAIL:          <unresolved security issues + location/symptom/cause/fix>
NOT VERIFIED:  <unchecked paths + why they could not be executed>
BLOCKED:       <work that could not start + the blocker>
NOT APPLICABLE:<checks that do not apply + why>
```

State any secret found by path and line only — never repeat its value.

## Additional Resources

- [references/secrets-and-data-hygiene.md](references/secrets-and-data-hygiene.md) —
  placeholders, environment variables, redaction, clipboard/saved-state hygiene, and
  incident handling.
- [references/dependency-and-build-hardening.md](references/dependency-and-build-hardening.md) —
  dependency audit, project-local installs, and preserving security checks in the build.

## Known Limitations

- This skill is guidance for cooperative engineering work; it does not perform automated
  pen-testing or replace a formal security audit.
- It does not cover infrastructure provisioning, cloud IAM policy review, or incident
  response beyond reporting a leaked credential.
- Specific library APIs and secure parameters must be verified against current official
  documentation before use.
