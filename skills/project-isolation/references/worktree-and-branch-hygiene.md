# Worktree and Branch Hygiene

Rules for creating isolated worktrees, keeping branches clean, and cleaning up safely.

## 1. Branch naming and creation

- Base new work on the default branch with a clean tree.
- Use `<type>/<short-name>`, for example `feat/password-generator-options`,
  `fix/clipboard-timeout`, `chore/<topic>`.

```bash
git status --porcelain            # must be empty before switching/branching
git switch main
git switch -c feat/<short-name>
git branch --show-current
```

## 2. Worktrees for parallel or experimental work

Use a separate worktree per parallel task or risky experiment instead of switching the
main checkout back and forth:

```bash
git worktree add ../<project>-<task> -b feat/<task> main
git worktree list
```

Rules:

- Each worktree works on its own branch; no two worktrees check out the same branch.
- Assign each agent a disjoint path list; no two agents edit the same file.
- Read-only agents (scout/planner) do not need a worktree and must not write.
- Report every worktree path, branch, and the paths each agent touched.

## 3. Staging discipline

- Stage files individually: `git add -- <path> ...`.
- Never use `git add -A`, `git add .`, or `git commit -a` when untracked or ignored files
  exist.
- Verify the staged list matches the declared scope:

```bash
git diff --cached --name-only
git diff --cached --check
```

- Unstage out-of-scope files with `git restore --staged -- <path>`.

## 4. Safe worktree removal

Removing a worktree is destructive: require explicit approval and confirm it is safe.

```bash
git worktree list
git -C ../<project>-<task> status --porcelain   # must be clean
git -C ../<project>-<task> log --oneline -1     # work merged or approved
```

- Confirm the branch is merged (PR merged) before removing the worktree or deleting the
  branch.
- Remove with `git worktree remove ../<project>-<task>`, then `git worktree prune`.
- Never delete a worktree that has uncommitted changes or unmerged commits.

## 5. Windows file-lock handling

On Windows a worktree removal can fail if a process holds a file open (`Permission denied`,
`EBUSY`, `being used by another process`):

1. Do not force-delete the directory or `.git/worktrees/` metadata.
2. Identify the locking process (editor, IDE, Gradle daemon, node, antivirus scan) and ask
   for it to be closed; report the exact error text.
3. Close the process with approval, then retry `git worktree remove`.
4. Only after the directory is removed, run `git worktree prune` to clear stale metadata.
5. If the lock persists, report the path and error as `BLOCKED`; do not use
   `Remove-Item -Recurse -Force` or `rm -rf` on the repository without approval.

## 6. History and remote safety

Never run without explicit approval:

- `git reset --hard`, `git rebase`, `git push --force`
- `git branch -D`, `git push origin --delete <branch>`
- `gh pr merge`, `gh pr close`
- any operation that discards uncommitted changes

Before any remote operation, verify the remote and branch (see
[workspace-boundaries.md](workspace-boundaries.md) §5).

## 7. Checklist

- [ ] tree clean before branching
- [ ] branch name and remote recorded
- [ ] parallel tasks use separate worktrees and disjoint paths
- [ ] staged paths equal declared scope
- [ ] worktree removal only after merge confirmation and clean status
- [ ] Windows locks reported, not force-deleted
