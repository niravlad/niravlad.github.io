/* Walk-through: initial load -> incremental insert/update -> duplicates & bad data -> reconciliation. */
SET NOCOUNT ON;
-- 0) Seed source: 10 good rows + 2 duplicates (case/whitespace variants) + 2 bad rows
INSERT SyncSource.dbo.Customers(Email,FullName,Phone)
SELECT CONCAT('user',n,'@example.com'), CONCAT('Customer ',n), CONCAT('+91-90000',RIGHT(CONCAT('0000',n),5))
FROM (VALUES(1),(2),(3),(4),(5),(6),(7),(8),(9),(10)) v(n);
INSERT SyncSource.dbo.Customers(Email,FullName,Phone) VALUES
 ('  USER3@Example.com ','Customer 3 (dup, wrong case)',NULL),   -- duplicate of user3 once normalized
 ('user4@example.com','Customer 4 (dup)',NULL),                  -- exact duplicate
 ('not-an-email','Bad Email Row',NULL),                          -- fails validation
 (NULL,'No Email Row',NULL);                                     -- fails validation
GO
PRINT '--- RUN 1: initial load ---';
EXEC SyncTarget.dbo.usp_SyncCustomers;
SELECT TOP 1 'Run1' r, Status,RowsRead,RowsInserted,RowsUpdated,RowsSkipped FROM SyncTarget.dbo.SyncRunLog ORDER BY RunId DESC;
GO
WAITFOR DELAY '00:00:00.100';
-- 1) Incremental changes in source: update 2 rows, insert 2 (one clashes with an existing e-mail owned by another row), no-op touch 1 row
UPDATE SyncSource.dbo.Customers SET FullName='Customer 1 (renamed)', ModifiedAt=SYSDATETIME() WHERE Email='user1@example.com';
UPDATE SyncSource.dbo.Customers SET Phone='+91-99999-99999', ModifiedAt=SYSDATETIME() WHERE Email='user2@example.com';
UPDATE SyncSource.dbo.Customers SET ModifiedAt=SYSDATETIME() WHERE Email='user5@example.com';   -- touched but unchanged -> skipped by hash
INSERT SyncSource.dbo.Customers(Email,FullName) VALUES ('new.customer@example.com','Brand New'), ('USER6@example.com','Clashes with Customer 6');
GO
PRINT '--- RUN 2: incremental ---';
EXEC SyncTarget.dbo.usp_SyncCustomers;
SELECT TOP 1 'Run2' r, Status,RowsRead,RowsInserted,RowsUpdated,RowsSkipped FROM SyncTarget.dbo.SyncRunLog ORDER BY RunId DESC;
PRINT '--- Idempotency: RUN 3 with no source changes reads 0 rows ---';
EXEC SyncTarget.dbo.usp_SyncCustomers;
SELECT TOP 1 'Run3' r, Status,RowsRead,RowsInserted,RowsUpdated,RowsSkipped FROM SyncTarget.dbo.SyncRunLog ORDER BY RunId DESC;
GO
PRINT '--- ERROR LOG ---';
SELECT RunId, SourceId, ErrorType, Detail FROM SyncTarget.dbo.SyncErrorLog ORDER BY ErrorId;
-- 2) Simulate drift the sync cannot see: someone edits the target by hand, and a source row is hard-deleted
UPDATE SyncTarget.dbo.Customers SET FullName='TAMPERED' WHERE Email='user7@example.com';
DELETE SyncSource.dbo.Customers WHERE Email='user8@example.com';
GO
PRINT '--- RECONCILIATION ---';
EXEC SyncTarget.dbo.usp_ReconcileCustomers;
GO
