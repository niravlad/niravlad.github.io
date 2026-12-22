# Demo 3 - Database Synchronization

Two databases, `SyncSource` (messy legacy data) and `SyncTarget` (clean, constrained), and a T-SQL sync engine that lives in the target.

## Run
```bash
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -C -i 01_setup.sql           # creates both databases + procedures
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -C -i 02_demo_scenario.sql   # walks through 3 sync runs and a reconciliation
```

## How it works (`usp_SyncCustomers`)
1. **Incremental extract** - only rows with `ModifiedAt` greater than a stored watermark.
2. **Normalize** - trim and lower-case e-mail, trim names, blank phone becomes NULL.
3. **Validate** - invalid e-mail or missing name is rejected and logged (`INVALID_EMAIL`, `MISSING_NAME`).
4. **Duplicates in the batch** - same normalized e-mail: the newest row wins, the others are logged (`DUPLICATE_IN_SOURCE`).
5. **Duplicates against the target** - e-mail already owned by a different source row is logged and skipped (`DUPLICATE_IN_TARGET`) instead of failing the whole run on the unique constraint.
6. **Insert / update** - a SHA2-256 row hash means a row that was "touched" but not changed is skipped. Data and watermark are committed in one transaction, so a failed run can be re-run safely.
7. **Run log + error log** - every run records rows read/inserted/updated/skipped; a hard failure rolls back and writes `RUN_FAILED`.

## Reconciliation (`usp_ReconcileCustomers`)
Independent of the sync log. It recomputes values from the live tables and reports `MISSING_IN_TARGET` (with the logged reason), `ORPHAN_IN_TARGET` (deleted in source) and `VALUE_MISMATCH` (target edited by hand).

## Output from the scenario
| Run | Read | Inserted | Updated | Skipped | Notes |
|-----|------|----------|---------|---------|-------|
| 1 (initial load) | 14 | 10 | 0 | 4 | 2 invalid rows, 2 duplicates rejected |
| 2 (incremental) | 5 | 1 | 2 | 2 | 1 unchanged row skipped by hash, 1 e-mail clash logged |
| 3 (no changes) | 0 | 0 | 0 | 0 | idempotent |

Reconciliation after simulating drift: 5 missing rows, each explained by an error-log reason; 1 orphan (source row deleted); 1 value mismatch (hand-edited target row).

## Known limits (deliberate, for a demo)
- Hard deletes in the source are *detected* by reconciliation but not propagated. A production version would use soft-delete flags or Change Tracking/CDC.
- The watermark is `ModifiedAt`; rows written with an identical timestamp as the previous watermark in a different transaction could be missed. Use `rowversion` or CDC where that matters.
