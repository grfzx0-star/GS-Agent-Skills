# Secrets and Data Hygiene

Rules for handling credentials, tokens, keys, clipboard content, saved state, and logs.

## 1. Never write secrets into artifacts

Do not put real secret values in:

- source files, tests, fixtures, examples, or comments
- commit messages, PR descriptions, issues, chat, or logs
- saved instance state, caches, preferences, analytics, or crash reports
- screenshots, build output, or the completion report

Use unmistakable placeholders instead:

```
API_KEY=<API_KEY>
DATABASE_URL=postgres://user:<PASSWORD>@localhost/db
```

## 2. Read secrets at runtime

| Language | Preferred pattern |
| --- | --- |
| Kotlin/Java | `System.getenv("API_KEY")` or a secret manager |
| Node/TypeScript | `process.env.API_KEY` (fail fast when missing) |
| Python | `os.environ["API_KEY"]` with presence check |
| Go | `os.Getenv` with explicit error when empty |

Never provide a hardcoded fallback secret; fail with a clear configuration error instead.

## 3. Logging redaction

- Do not log request bodies, `Authorization` headers, cookies, query strings containing
  tokens, or full exception payloads that may contain credentials.
- Apply a redaction helper to sensitive fields before logging.
- Keep stack traces server-side; return generic error messages to clients.

## 4. Clipboard and sensitive UI (Android and desktop)

- Mark sensitive clips where the platform supports it (for example Android
  `ClipDescription.EXTRA_IS_SENSITIVE` on API 33+).
- Clear sensitive clips automatically after a short timeout, and only when the clipboard
  still holds the value you placed there.
- Mask sensitive input by default (`PasswordVisualTransformation`), with an explicit reveal
  control.
- Keep secret values in memory only — never in `rememberSaveable`, saved instance state,
  or persistent storage.
- Never log secret values or clipboard contents.

## 5. Pre-commit checks

```bash
# list staged files
git diff --cached --name-only
# report only the file names that contain a credential-like pattern
git diff --cached --name-only | xargs -r grep -lIE "(api[_-]?key|secret|password|token|private key)" || true
```

Report matches by file path (and line number via `grep -nI ... | cut -d: -f1,2`) only.
Never print the matching line itself: a plain `grep` over a staged diff echoes the real
credential into the terminal, the agent transcript, and any log that captures it.

Ensure `.env`, `*.pem`, `*.key`, keystores, and credential stores are in `.gitignore`.

## 6. If a secret is found

1. Report the exact path and line number to the owner.
2. Do not copy the secret value into the response or logs.
3. Recommend rotation immediately — treat the value as compromised.
4. Remove it from the working tree and history only with approval; rotation matters more
   than deleting the file.

## 7. Checklist

- [ ] no real secret values in code, tests, docs, logs, saved state, or commits
- [ ] secrets read from environment or secret manager at runtime
- [ ] sensitive fields redacted from logs
- [ ] sensitive clipboard clips marked and auto-cleared
- [ ] `.env` and key files ignored by version control
- [ ] any discovered secret reported by location and rotated
