# Migrations and Rollback (P-021, P-022)

Reversible migrations and a written rollback plan are the two halves of one rule: a change
you cannot undo must be a change you can afford to finish.

## 1. Expand / contract

Ship a schema or data change across more than one release; never all at once.

| Step | Release | Action | Reversible how |
| --- | --- | --- | --- |
| Expand | N | add the new column/table, stop omitting it, write both shapes | drop the new shape |
| Backfill | N | fill old rows in batches with the new value | stop the backfill, old value intact |
| Switch | N+1 | read from the new shape, keep writing both | flip reads back to old shape |
| Contract | N+2 | stop writing the old shape, then drop it | restore from backup — irreversible |

Rules:

- Destructive removal (`DROP COLUMN`, `DROP TABLE`, data rewrite, type narrowing) ships in a
  **later** release than the one that stops reading the old shape.
- The backfill must be idempotent and resumable; a failure mid-batch must not leave
  half-written rows.
- The contract step is the first truly irreversible step. Confirm no code path still reads
  the old shape before it runs.

## 2. Making the irreversibility explicit

When a step cannot be reversed:

1. Say so in the plan, in plain words.
2. Name the compensating action (restore backup, replay from log, manual correction).
3. Record where the backup lives and how it was verified — a backup never restored is
   unverified (`NOT VERIFIED`).
4. Get explicit approval for that step on its own; approval for the reversible part is not
   approval for the irreversible part.

## 3. Backup verification

- Take a snapshot before the first irreversible step, at a point the migration has not
  touched.
- Verify it by restoring to a scratch instance and running a row-count or checksum check.
- Record the snapshot id, the timestamp, and the verification result.

## 4. Rollback plan template

```
Trigger:        <signal and threshold, e.g. error rate > 2% for 5 min in stage 1>
Decision owner: <role or person>
Strategy:       <flag off | redeploy previous artifact | forward fix>
Steps:          1) <exact command>
                2) <exact command>
Verify:         <signal reads back to baseline>
Restore time:   <measured or estimated minutes>
Freeze window:  <commit range that reverts with the artifact>
Residual risk:  <data written by the bad version that cannot be reverted>
```

Strategy order — pick the fastest reversible option available, and say which one:

1. **Feature flag off** — seconds, no redeploy, no data change.
2. **Traffic shift / previous artifact redeploy** — minutes, needs the previous artifact to
   still be available.
3. **Forward fix** — use when rollback is impossible (irreversible migration, cache or
   message format change); state that this is the choice and why.

## 5. Rollback-verification record

A rollback that has never been run is `NOT VERIFIED`, not "should work". Rehearse it when
the cost of being wrong is high:

- run the rollback against a staging copy of the release,
- record the time it took to restore the health signal,
- record anything that broke during the rehearsed rollback.

## 6. Release notes

For every release, record:

- user-visible changes and any breaking change,
- migration steps and their direction (expand or contract),
- the artifact identity and the migration version applied,
- residual risk the rollback cannot undo.
