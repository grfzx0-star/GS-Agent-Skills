# Rollout and Monitoring (P-024)

A rollout is a controlled experiment with a stop button. Decide the stages and the stopping
threshold before the first stage starts.

## 1. Stage order

Declare the plan in advance, from smallest blast radius to largest:

| Stage | Audience | Typical duration | Roll out to next when |
| --- | --- | --- | --- |
| 1 | canary / internal users | minutes to hours | signals within threshold |
| 2 | small percentage of traffic | hours | no new errors, latency flat |
| 3 | one region or shard | half a day | no regression in dashboards |
| 4 | everyone | — | unchanged from baseline for an agreed window |

Write the stage order into the release plan before starting. If the platform has no staged
rollout, say so and mark the staged-rollout check `NOT VERIFIED` — do not silently treat a
single-shot deploy as staged.

## 2. Health signals

Pick a small set of signals that actually reflect user impact, and record the numeric
value of each at each stage:

| Signal | Example metric | Baseline (previous release) |
| --- | --- | --- |
| Error rate | 5xx / total requests | 0.4 % |
| Latency | p95 request duration | 180 ms |
| Saturation | CPU / memory / queue depth | 55 % |
| Functional | failed jobs, failed payments | 0 |
| New errors | error classes absent before | none |

Also watch for the failures a deploy can cause that dashboards miss: crash loops, failed
migrations, background jobs piling up, and alerts that fired but were not routed.

## 3. Stop conditions

State the numeric threshold in advance; stop at the first signal that crosses it instead of
arguing about cause:

```
if error_rate > 2 % for 5 minutes OR p95 > 600 ms OR any new error class
   -> stop the rollout
   -> execute the rollback plan (see migration-and-rollback.md)
   -> record the observed values in the incident record
```

A stop condition without a number is not a stop condition.

## 4. Post-deploy verification

Before declaring the release successful:

- confirm the deployed artifact identity matches the one that passed the gate
- confirm the migration version applied is the one expected
- record the observed signal values for the last stage
- confirm no alert fired that was not explained
- confirm the rollback path is still available until the agreed window has elapsed

## 5. What "done" means

A release is complete when the completion report states:

1. the artifact identity (commit / tag / digest),
2. which checks ran on that artifact and their output,
3. the migration version and its reversibility,
4. the rollout stages that ran and the observed values for each,
5. whether the rollback was executed or rehearsed (otherwise `NOT VERIFIED`).

If monitoring does not exist in the target environment, the rollout verdict is `NOT
VERIFIED` with that reason — a deploy that returned success is not evidence that users are
unaffected.
