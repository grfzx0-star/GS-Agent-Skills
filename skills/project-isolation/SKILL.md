---
name: project-isolation
description: Keeps agent work inside declared repository boundaries, clean branches, and isolated worktrees. Use before editing files, switching branches, staging or committing, pushing, creating pull requests, installing dependencies, or running parallel agents across repositories, so that commands never target the wrong repository or branch, uncommitted work is never destroyed, and parallel tasks do not pollute the main working tree.
license: MIT
compatibility: Language-agnostic (any Git repository, any language or toolchain)
metadata:
  author: grfzx0-star
  version: "0.1.0"
---

# Project Isolation

Treat the working tree as a bounded blast zone. Before every write, push, branch switch,
or dependency install, prove which repository and branch you are in, declare the paths in
scope, and contain every action to them. Isolation is a gate, not an afterthought.

## Core Rules

### 1. Verify Repository and Branch Identity (P-010)

Before any write, push, branch, or PR command, prove where you are:

- Run `git rev-parse --show-toplevel`, `git branch --show-current`, and `git remote -v`
  from the target directory; record the output.
- Confirm the remote URL matches the repository the user named. If it does not, stop and
  report the mismatch instead of running the command.
- Never assume the current directory is the intended repository; `cd` is not proof.
- If a path resolves to a different repository root than declared, treat it as out of scope.

See [references/workspace-boundaries.md](references/workspace-boundaries.md).

### 2. Protect Uncommitted Work (P-011)

Never lose or overwrite a dirty working tree.

- Run `git status --porcelain` before switching branches, rebasing, merging, or cleaning.
- If modified, staged, or untracked files exist, stop and report them before any branch
  switch or merge; do not discard them with `git switch --discard-changes`,
  `git reset --hard`, or `git checkout -- .` without explicit approval.
- If an operation would be blocked because of uncommitted changes (including `UU`
  conflict markers), report the conflicting paths and ask how to proceed.
- Never commit unrelated scratch files or conflict leftovers from a multi-repository task.

See [references/workspace-boundaries.md](references/workspace-boundaries.md).

### 3. Isolate Parallel or Experimental Work with Worktrees (P-012)

Work on a clean named branch, and move parallel or experimental work out of the main
checkout.

- Branch from an up-to-date default branch: `git switch main` then
  `git switch -c <type>/<short-name>`; never commit directly to the default branch.
- For parallel tasks or risky experiments, create a separate worktree on its own branch:
  `git worktree add ../<project>-<task> -b <type>/<task> main`.
- Assign each parallel agent a disjoint path list; no two agents edit the same file in one
  tree.
- Before removing a worktree, confirm its work is merged or approved. On Windows, remove
  the worktree directory, then prune stale metadata with `git worktree prune`; if a file
  lock persists, report the locking process instead of force-deleting files.

See [references/worktree-and-branch-hygiene.md](references/worktree-and-branch-hygiene.md).

### 4. Isolate Dependencies and Runtimes (P-013)

Keep installs inside the project environment, never global.

- Use project-local environments (virtualenv, `node_modules`, Gradle wrapper, SDK
  manager) instead of `pip install` directly into the system interpreter or
  `npm install -g`.
- Global installs, system package managers, or edits to user-level tool configuration
  require explicit approval and a stated reason why a local install is insufficient.
- Never add a dependency, plugin, or tool outside the declared scope of the task.

### 5. Verify the Destination Before Push or PR (P-014)

Double-check the target of every remote operation.

- Before `git push`, run `git remote -v` and `git rev-parse --abbrev-ref HEAD` and confirm
  the remote and branch match the named repository.
- Before `gh pr create`, `gh pr merge`, `gh pr close`, or `git push --delete`, pass the
  `--repo <owner>/<name>` explicitly and confirm the current directory's remote matches.
- Confirm the branch being deleted is not the default branch and is not carrying unmerged
  work; deleting remote branches or closing PRs requires explicit approval.
- Never run destructive remote commands from a directory whose repository identity was not
  verified.

### 6. Stay Inside the Authorization Boundary (P-004)

- Default operating mode is read-only: inspection, analysis, standards comparison, and
  plans are permitted without asking.
- Creating or editing files, installing dependencies, Git staging, commits, branches,
  pushes, PR changes, deletions, and releases require explicit approval.
- Approval is specific to the action requested; approval for one edit is not approval to
  install, push, or delete anything.
- Never delete untracked directories, stray clones, worktrees, or branches without explicit
  approval, even when they look like leftovers.

## Mandatory Completion Report

End every task with this status block using exactly these five labels:

```
PASS:          <verified isolation facts + the exact command or evidence>
FAIL:          <scope or isolation violations found + location/symptom/cause/fix>
NOT VERIFIED:  <untested paths + why they could not be checked>
BLOCKED:       <work that could not start + the blocker>
NOT APPLICABLE:<checks that do not apply + why>
```

The PASS line must state the repository root, the branch, and the paths observed.

## Additional Resources

- [references/workspace-boundaries.md](references/workspace-boundaries.md) — pre-flight
  checks for path, branch, and remote identity; nested-repository detection.
- [references/worktree-and-branch-hygiene.md](references/worktree-and-branch-hygiene.md) —
  worktree creation, branch hygiene, safe cleanup, and Windows file-lock handling.

## Known Limitations

- This skill governs cooperative agent behavior and Git hygiene; it does not provide
  OS-level sandboxing, container isolation, or filesystem permissions.
- It does not cover secret storage, credential rotation, or remote access control.
- Commands are illustrative Git examples; other version-control systems need equivalent
  checks.
