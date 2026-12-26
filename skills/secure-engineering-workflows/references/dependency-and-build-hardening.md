# Dependency and Build Hardening

Rules for auditing dependencies and preserving security controls through the build.

## 1. Audit before adding a dependency

For every new package, record:

| Field | Requirement |
| --- | --- |
| Source | Official registry only (npm, Maven Central, PyPI, crates.io) |
| Name | Exact package name verified on the registry; watch for typosquats |
| Version | Pinned or constrained as the project already does |
| Integrity | Lockfile / checksum updated, never disabled |
| Purpose | One line on why existing dependencies do not cover it |
| Maintenance | Recent release and no known critical advisories |

Do not install from unverified URLs, tarballs, forks, or paste arbitrary install commands.

## 2. Project-local installs

| Ecosystem | Local install | Avoid |
| --- | --- | --- |
| Node | `npm install --save-dev <pkg>` / lockfile | `npm install -g` |
| Python | `python -m venv .venv` then `pip install <pkg>` | system `pip install` |
| Gradle | version catalog + wrapper (`./gradlew`) | ad-hoc scripts |
| Go | `go get <module>@<version>` with `go.sum` | unpinned `latest` |

Global installs require explicit approval and a reason a local install is insufficient.

## 3. Do not weaken the build

Never do any of these to make a build or test pass:

- disable TLS certificate verification or certificate pinning
- disable lint, `detekt`, `ktlint`, or security rules; never add blanket suppressions
- strip or delay ProGuard/R8 rules that protect security checks
- disable CSRF, CORS, auth, permission checks, or strict mode
- remove integrity checks, signatures, or lockfiles
- use deprecated/weak crypto (MD5, SHA-1, ECB, static IVs) or custom crypto

If a check blocks the work, report the finding with its location and ask how to fix the
root cause.

## 4. Pre-build verification

```bash
# dependency inventory (adapt to the ecosystem)
npm audit --omit=dev            # Node
pip-audit                       # Python
./gradlew dependencies          # Gradle
```

Quote the output. A finding that cannot be checked in this environment is `NOT VERIFIED`,
not `PASS`.

## 5. Checklist

- [ ] every new dependency verified on the official registry and pinned
- [ ] installs are project-local
- [ ] no disabled security/lint/build checks
- [ ] no weak crypto or custom crypto
- [ ] new dependencies and purpose listed in the completion report
