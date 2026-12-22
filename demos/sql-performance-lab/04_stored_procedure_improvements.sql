/* Stored procedure refactor: cursor/row-by-row version vs set-based version. Same output, very different cost. */
USE PerfLab;
GO
-- Scalar UDF used by the legacy procedure (executes once per row)
CREATE OR ALTER FUNCTION dbo.fn_CustomerTier(@customerId INT) RETURNS VARCHAR(10) AS
BEGIN
  DECLARE @t DECIMAL(14,2) = (SELECT ISNULL(SUM(TotalAmount),0) FROM dbo.Orders WHERE CustomerId=@customerId AND Status<>'CANCELLED');
  RETURN CASE WHEN @t>=100000 THEN 'PLATINUM' WHEN @t>=50000 THEN 'GOLD' WHEN @t>=10000 THEN 'SILVER' ELSE 'BRONZE' END;
END
GO
IF OBJECT_ID('dbo.CustomerTierReport_Legacy') IS NOT NULL DROP TABLE dbo.CustomerTierReport_Legacy;
CREATE TABLE dbo.CustomerTierReport_Legacy(CustomerId INT PRIMARY KEY, Tier VARCHAR(10));
IF OBJECT_ID('dbo.CustomerTierReport') IS NOT NULL DROP TABLE dbo.CustomerTierReport;
CREATE TABLE dbo.CustomerTierReport(CustomerId INT PRIMARY KEY, Tier VARCHAR(10), LifetimeValue DECIMAL(14,2));
GO
-- BEFORE: cursor + scalar UDF + row-by-row insert
CREATE OR ALTER PROCEDURE dbo.usp_BuildTierReport_Legacy AS
BEGIN
  SET NOCOUNT ON; TRUNCATE TABLE dbo.CustomerTierReport_Legacy;
  DECLARE @id INT;
  DECLARE cur CURSOR FAST_FORWARD FOR SELECT CustomerId FROM dbo.Customers;
  OPEN cur; FETCH NEXT FROM cur INTO @id;
  WHILE @@FETCH_STATUS=0 BEGIN
    INSERT dbo.CustomerTierReport_Legacy VALUES(@id, dbo.fn_CustomerTier(@id));
    FETCH NEXT FROM cur INTO @id;
  END
  CLOSE cur; DEALLOCATE cur;
END
GO
-- AFTER: one set-based statement, one pass over Orders, plus error handling + transaction
CREATE OR ALTER PROCEDURE dbo.usp_BuildTierReport AS
BEGIN
  SET NOCOUNT, XACT_ABORT ON;
  BEGIN TRY
    BEGIN TRAN;
    TRUNCATE TABLE dbo.CustomerTierReport;
    INSERT dbo.CustomerTierReport(CustomerId,Tier,LifetimeValue)
    SELECT c.CustomerId,
           CASE WHEN v.T>=100000 THEN 'PLATINUM' WHEN v.T>=50000 THEN 'GOLD' WHEN v.T>=10000 THEN 'SILVER' ELSE 'BRONZE' END,
           v.T
    FROM dbo.Customers c
    OUTER APPLY (SELECT ISNULL(SUM(o.TotalAmount),0) T FROM dbo.Orders o WHERE o.CustomerId=c.CustomerId AND o.Status<>'CANCELLED') v;
    COMMIT;
  END TRY
  BEGIN CATCH
    IF @@TRANCOUNT>0 ROLLBACK; THROW;
  END CATCH
END
GO
DECLARE @t DATETIME2 = SYSDATETIME(), @ms1 INT, @ms2 INT;
-- (run 03 first so the supporting indexes exist)
EXEC dbo.usp_BuildTierReport_Legacy;  SET @ms1 = DATEDIFF(MILLISECOND,@t,SYSDATETIME()); SET @t = SYSDATETIME();
EXEC dbo.usp_BuildTierReport;         SET @ms2 = DATEDIFF(MILLISECOND,@t,SYSDATETIME());
SELECT @ms1 AS Legacy_ms, @ms2 AS Optimized_ms, CAST(@ms1*1.0/NULLIF(@ms2,0) AS DECIMAL(10,1)) AS Speedup_x;
-- Prove identical results
SELECT COUNT(*) AS MismatchedRows FROM dbo.CustomerTierReport a JOIN dbo.CustomerTierReport_Legacy b ON a.CustomerId=b.CustomerId WHERE a.Tier<>b.Tier;
GO
