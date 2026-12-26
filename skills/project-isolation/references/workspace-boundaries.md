# Workspace Boundaries

Pre-flight checks that prove which repository, branch, and paths an agent may touch.

## 1. Pre-flight identity check

Run these from the directory you intend to edit:

```bash
pwd -W 2>/dev/null || pwd          # absolute location
git rev-parse --show-toplevel      # authoritative repository root
git branch --show-current          # current branch
git remote -v                      # confirms which project this is
git status --porcelain             # uncommitted work that must be protected
```

Record the output. The `show-toplevel` path is the only directory you may write under,
and the remote URL must match the project the user named.

## 2. Declare in-scope paths

Before editing, write down the exact files or directories in scope, for example:

```
Root:     /path/to/project
Branch:   feat/password-generator-options
Remote:   git@github.com:owner/project.git
Scope:    app/src/main/java/com/uas/android/PasswordGenerator.kt
          app/src/test/java/com/uas/android/PasswordGeneratorTest.kt
```

Any path not listed is out of scope.

## 3. Dirty tree and unresolved conflicts

`git status --porcelain` codes that block branch switching or merging:

| Code | Meaning | Action |
| --- | --- | --- |
| ` M`, `M `, `MM` | modified or staged changes | Report; do not switch or discard without approval |
| `??` | untracked files | Report; do not stage or delete unless in scope |
| `UU`, `AA`, `DD` | unmerged/conflict entries | Report the paths; resolve only with approval |
| `D ` | staged deletion | Report before committing |

Never use `git switch --discard-changes`, `git reset --hard`, or `git checkout -- .` on a
dirty tree without explicit approval.

## 4. Nested repositories and stray clones

A repository root inside another repository (without being declared as a submodule) is a
separate clone and out of scope:

```bash
git -C path/to/subdir rev-parse --show-toplevel
```

- If the output differs from the declared root, the subdirectory belongs to another
  repository.
- Report it with its remotes (`git -C path/to/subdir remote -v`) and leave it untouched.
- Deleting a stray clone requires explicit approval; it may hold unpushed commits.

## 5. Verify remote operations

Before `git push`, `gh pr create`, `gh pr merge`, or `gh pr close`:

```bash
git remote -v
git rev-parse --abbrev-ref HEAD
gh repo view <owner>/<name> --json nameWithOwner
```

Pass `--repo <owner>/<name>` explicitly on `gh` commands so they cannot silently target a
different repository. Never run a destructive remote command from an unverified directory.

## 6. Ignored and generated directories

These are output, not source. Do not edit them unless the scope names them:

- `build/`, `dist/`, `out/`, `.gradle/`, `.idea/`, `.vscode/`
- `node_modules/`, `__pycache__/`, `.venv/`
- any path matched by `.gitignore`

Inspect ignored state with:

```bash
git status --short --ignored
```

## 7. Boundary checklist

- [ ] `git rev-parse --show-toplevel` recorded
- [ ] current branch and remote recorded and matching
- [ ] `git status --porcelain` inspected; dirty work protected
- [ ] in-scope paths listed
- [ ] every planned write path resolves to the same root
- [ ] no nested clone, sibling repository, or ignored output in scope
- [ ] remote commands carry an explicit `--repo` / verified remote
