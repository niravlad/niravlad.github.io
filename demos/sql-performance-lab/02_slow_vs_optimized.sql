/* Slow vs optimized queries (same result, different plan). Turn on "Include Actual Execution Plan" (Ctrl+M) in SSMS / Azure Data Studio
   and compare plans side by side. STATISTICS IO prints logical reads, STATISTICS TIME prints CPU/elapsed. */
USE PerfLab;
GO
-- Supporting indexes (the queries below are slow because of HOW they are written, not because indexes are missing)
DROP INDEX IF EXISTS IX_Orders_OrderDate ON dbo.Orders;     CREATE INDEX IX_Orders_OrderDate ON dbo.Orders(OrderDate) INCLUDE (TotalAmount);
DROP INDEX IF EXISTS IX_Customers_Email  ON dbo.Customers;  CREATE INDEX IX_Customers_Email  ON dbo.Customers(Email);
DROP INDEX IF EXISTS IX_OrderItems_Product ON dbo.OrderItems; CREATE INDEX IX_OrderItems_Product ON dbo.OrderItems(ProductCode);
GO
SET NOCOUNT ON; SET STATISTICS IO ON; SET STATISTICS TIME ON;
GO
PRINT '=== A. SLOW: function on the column (non-SARGable) -> Index SCAN ===';
SELECT COUNT(*), SUM(TotalAmount) FROM dbo.Orders WHERE YEAR(OrderDate)=2025 AND MONTH(OrderDate)=6;
PRINT '=== A. FAST: range predicate (SARGable) -> Index SEEK ===';
SELECT COUNT(*), SUM(TotalAmount) FROM dbo.Orders WHERE OrderDate >= '2025-06-01' AND OrderDate < '2025-07-01';
GO
PRINT '=== B. SLOW: leading wildcard -> scan ===';
SELECT CustomerId, FullName FROM dbo.Customers WHERE Email LIKE '%user19999@%';
PRINT '=== B. FAST: prefix match -> seek ===';
SELECT CustomerId, FullName FROM dbo.Customers WHERE Email LIKE 'user19999@%';
GO
PRINT '=== C. SLOW: implicit conversion (NVARCHAR parameter vs VARCHAR column) ===';
DECLARE @p1 NVARCHAR(20)=N'SKU-123';
SELECT COUNT(*) FROM dbo.OrderItems WHERE ProductCode=@p1;
PRINT '=== C. FAST: parameter type matches the column ===';
DECLARE @p2 VARCHAR(20)='SKU-123';
SELECT COUNT(*) FROM dbo.OrderItems WHERE ProductCode=@p2;
GO
