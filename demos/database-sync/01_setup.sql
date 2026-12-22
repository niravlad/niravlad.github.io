/* Demo 3 - Database Synchronization: source + target databases, sync/reconcile procedures. SQL Server 2016+ */
USE master;
GO
IF DB_ID('SyncSource') IS NOT NULL BEGIN ALTER DATABASE SyncSource SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE SyncSource; END
IF DB_ID('SyncTarget') IS NOT NULL BEGIN ALTER DATABASE SyncTarget SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE SyncTarget; END
CREATE DATABASE SyncSource; CREATE DATABASE SyncTarget;
GO
USE SyncSource;
GO
-- Messy "legacy" source: no unique constraint on Email, free-text, can contain duplicates and bad rows
CREATE TABLE dbo.Customers(
  CustomerId INT IDENTITY PRIMARY KEY,
  Email      NVARCHAR(150) NULL,
  FullName   NVARCHAR(100) NULL,
  Phone      NVARCHAR(30)  NULL,
  ModifiedAt DATETIME2     NOT NULL DEFAULT SYSDATETIME());
CREATE INDEX IX_Customers_ModifiedAt ON dbo.Customers(ModifiedAt);
GO
USE SyncTarget;
GO
CREATE TABLE dbo.Customers(
  TargetId  INT IDENTITY PRIMARY KEY,
  SourceId  INT NOT NULL CONSTRAINT UQ_Customers_SourceId UNIQUE,   -- idempotency key
  Email     NVARCHAR(150) NOT NULL CONSTRAINT UQ_Customers_Email UNIQUE,  -- business key, normalized (trim + lower)
  FullName  NVARCHAR(100) NOT NULL,
  Phone     NVARCHAR(30)  NULL,
  RowHash   BINARY(32)    NOT NULL,                                    -- SHA2-256 of business columns -> cheap change detection
  SyncedAt  DATETIME2     NOT NULL DEFAULT SYSDATETIME());
CREATE TABLE dbo.SyncWatermark(TableName SYSNAME PRIMARY KEY, LastModifiedAt DATETIME2 NOT NULL);
CREATE TABLE dbo.SyncRunLog(RunId INT IDENTITY PRIMARY KEY, StartedAt DATETIME2 DEFAULT SYSDATETIME(), FinishedAt DATETIME2 NULL,
  Status VARCHAR(10) NOT NULL DEFAULT 'RUNNING', RowsRead INT, RowsInserted INT, RowsUpdated INT, RowsSkipped INT, Message NVARCHAR(2000) NULL);
CREATE TABLE dbo.SyncErrorLog(ErrorId INT IDENTITY PRIMARY KEY, RunId INT NOT NULL, LoggedAt DATETIME2 DEFAULT SYSDATETIME(),
  SourceId INT NULL, ErrorType VARCHAR(30) NOT NULL, Detail NVARCHAR(500) NOT NULL);
INSERT dbo.SyncWatermark VALUES('Customers','1900-01-01');
GO
CREATE OR ALTER PROCEDURE dbo.usp_SyncCustomers AS
BEGIN
  SET NOCOUNT, XACT_ABORT ON;
  DECLARE @run INT, @wm DATETIME2, @newWm DATETIME2, @read INT=0, @ins INT=0, @upd INT=0, @skip INT=0;
  INSERT dbo.SyncRunLog DEFAULT VALUES; SET @run = SCOPE_IDENTITY();
  BEGIN TRY
    SELECT @wm = LastModifiedAt FROM dbo.SyncWatermark WHERE TableName='Customers';

    -- 1) EXTRACT changes since the watermark and NORMALIZE
    SELECT s.CustomerId AS SourceId, LOWER(LTRIM(RTRIM(s.Email))) AS Email, LTRIM(RTRIM(s.FullName)) AS FullName,
           NULLIF(LTRIM(RTRIM(s.Phone)),'') AS Phone, s.ModifiedAt
    INTO #stage FROM SyncSource.dbo.Customers s WHERE s.ModifiedAt > @wm;
    SELECT @read = COUNT(*), @newWm = MAX(ModifiedAt) FROM #stage;

    -- 2) VALIDATE: bad rows go to the error log, not into the target
    SELECT SourceId, CASE WHEN Email IS NULL OR Email NOT LIKE '_%@_%._%' THEN 'INVALID_EMAIL' ELSE 'MISSING_NAME' END AS ErrorType
    INTO #bad FROM #stage WHERE Email IS NULL OR Email NOT LIKE '_%@_%._%' OR FullName IS NULL OR FullName='';
    INSERT dbo.SyncErrorLog(RunId,SourceId,ErrorType,Detail)
      SELECT @run, SourceId, ErrorType, CONCAT('Row rejected by validation (',ErrorType,')') FROM #bad;
    DELETE s FROM #stage s JOIN #bad b ON b.SourceId=s.SourceId;

    -- 3) DUPLICATES inside the batch: same normalized email -> keep the most recently modified, log the rest
    ;WITH d AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY Email ORDER BY ModifiedAt DESC, SourceId DESC) rn FROM #stage)
    SELECT SourceId, Email INTO #dupes FROM d WHERE rn>1;
    INSERT dbo.SyncErrorLog(RunId,SourceId,ErrorType,Detail)
      SELECT @run, SourceId, 'DUPLICATE_IN_SOURCE', CONCAT('Duplicate of newer record with e-mail ', Email) FROM #dupes;
    DELETE s FROM #stage s JOIN #dupes d ON d.SourceId=s.SourceId;

    -- 4) DUPLICATES vs target: e-mail already owned by a DIFFERENT source row -> would violate UQ_Customers_Email
    SELECT s.SourceId, s.Email INTO #clash FROM #stage s JOIN dbo.Customers t ON t.Email=s.Email AND t.SourceId<>s.SourceId;
    INSERT dbo.SyncErrorLog(RunId,SourceId,ErrorType,Detail)
      SELECT @run, SourceId, 'DUPLICATE_IN_TARGET', CONCAT('E-mail already belongs to another customer: ', Email) FROM #clash;
    DELETE s FROM #stage s JOIN #clash c ON c.SourceId=s.SourceId;

    -- 5) APPLY: update only rows whose hash changed, insert new ones (one transaction)
    ALTER TABLE #stage ADD RowHash BINARY(32);
    UPDATE #stage SET RowHash = HASHBYTES('SHA2_256', CONCAT(Email,'|',FullName,'|',ISNULL(Phone,'')));
    BEGIN TRAN;
      UPDATE t SET Email=s.Email, FullName=s.FullName, Phone=s.Phone, RowHash=s.RowHash, SyncedAt=SYSDATETIME()
      FROM dbo.Customers t JOIN #stage s ON s.SourceId=t.SourceId WHERE t.RowHash<>s.RowHash;
      SET @upd=@@ROWCOUNT;
      INSERT dbo.Customers(SourceId,Email,FullName,Phone,RowHash)
        SELECT s.SourceId,s.Email,s.FullName,s.Phone,s.RowHash FROM #stage s WHERE NOT EXISTS (SELECT 1 FROM dbo.Customers t WHERE t.SourceId=s.SourceId);
      SET @ins=@@ROWCOUNT;
      -- advance the watermark ONLY inside the same transaction as the data
      IF @newWm IS NOT NULL UPDATE dbo.SyncWatermark SET LastModifiedAt=@newWm WHERE TableName='Customers';
    COMMIT;

    SET @skip = @read - @ins - @upd;
    UPDATE dbo.SyncRunLog SET FinishedAt=SYSDATETIME(), Status='SUCCESS', RowsRead=@read, RowsInserted=@ins, RowsUpdated=@upd, RowsSkipped=@skip WHERE RunId=@run;
  END TRY
  BEGIN CATCH
    IF @@TRANCOUNT>0 ROLLBACK;
    INSERT dbo.SyncErrorLog(RunId,SourceId,ErrorType,Detail) VALUES(@run,NULL,'RUN_FAILED',LEFT(ERROR_MESSAGE(),500));
    UPDATE dbo.SyncRunLog SET FinishedAt=SYSDATETIME(), Status='FAILED', Message=ERROR_MESSAGE() WHERE RunId=@run;
    THROW;
  END CATCH
END
GO
-- Reconciliation: compares source vs target independently of the sync log (trust, but verify)
CREATE OR ALTER PROCEDURE dbo.usp_ReconcileCustomers AS
BEGIN
  SET NOCOUNT ON;
  SELECT CustomerId AS SourceId, LOWER(LTRIM(RTRIM(Email))) Email, LTRIM(RTRIM(FullName)) FullName, NULLIF(LTRIM(RTRIM(Phone)),'') Phone
  INTO #src FROM SyncSource.dbo.Customers;

  SELECT 'Row counts' AS Check_, (SELECT COUNT(*) FROM #src) AS SourceRows, (SELECT COUNT(*) FROM dbo.Customers) AS TargetRows,
         (SELECT COUNT(DISTINCT SourceId) FROM dbo.SyncErrorLog WHERE SourceId IS NOT NULL
            AND SourceId NOT IN (SELECT SourceId FROM dbo.Customers)) AS ExplainedByErrorLog;

  SELECT 'MISSING_IN_TARGET' AS Issue, s.SourceId, s.Email,
         ISNULL((SELECT TOP 1 e.ErrorType FROM dbo.SyncErrorLog e WHERE e.SourceId=s.SourceId ORDER BY e.ErrorId DESC),'UNEXPLAINED') AS Reason
  FROM #src s WHERE NOT EXISTS (SELECT 1 FROM dbo.Customers t WHERE t.SourceId=s.SourceId)
  UNION ALL
  SELECT 'ORPHAN_IN_TARGET', t.SourceId, t.Email, 'Deleted/absent in source' FROM dbo.Customers t WHERE NOT EXISTS (SELECT 1 FROM #src s WHERE s.SourceId=t.SourceId)
  UNION ALL
  SELECT 'VALUE_MISMATCH', t.SourceId, t.Email, 'Source changed since last sync or target edited'
  FROM dbo.Customers t JOIN #src s ON s.SourceId=t.SourceId
  WHERE HASHBYTES('SHA2_256', CONCAT(t.Email,'|',t.FullName,'|',ISNULL(t.Phone,''))) <> HASHBYTES('SHA2_256', CONCAT(s.Email,'|',s.FullName,'|',ISNULL(s.Phone,'')));  -- recompute from LIVE target columns, not the stored hash
END
GO
