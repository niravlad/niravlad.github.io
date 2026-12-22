/* Index optimization: same workload query measured with NO nonclustered indexes, then with two targeted ones. */
USE PerfLab;
GO
-- reset: drop every non-PK index so this script is repeatable
DROP INDEX IF EXISTS IX_Orders_OrderDate ON dbo.Orders;
DROP INDEX IF EXISTS IX_Orders_Customer ON dbo.Orders;
DROP INDEX IF EXISTS IX_Orders_Customer_Status ON dbo.Orders;
DROP INDEX IF EXISTS IX_Customers_Email ON dbo.Customers;
DROP INDEX IF EXISTS IX_OrderItems_Product ON dbo.OrderItems;
DROP INDEX IF EXISTS IX_OrderItems_OrderId ON dbo.OrderItems;
GO
SET NOCOUNT ON;
DECLARE @c INT = (SELECT TOP 1 CustomerId FROM dbo.Orders WHERE Status IN ('NEW','PAID') GROUP BY CustomerId ORDER BY COUNT(*) DESC, CustomerId); -- a busy customer
SET STATISTICS IO ON; SET STATISTICS TIME ON;
PRINT '=== BEFORE: only clustered PKs -> two full scans + hash join ===';
SELECT o.OrderId,o.OrderDate,o.Status,i.ProductCode,i.Quantity,i.UnitPrice
FROM dbo.Orders o JOIN dbo.OrderItems i ON i.OrderId=o.OrderId
WHERE o.CustomerId=@c AND o.Status IN ('NEW','PAID') ORDER BY o.OrderDate DESC;
GO
SET STATISTICS IO OFF; SET STATISTICS TIME OFF;
CREATE NONCLUSTERED INDEX IX_Orders_Customer_Status ON dbo.Orders(CustomerId, Status) INCLUDE (OrderDate);
CREATE NONCLUSTERED INDEX IX_OrderItems_OrderId     ON dbo.OrderItems(OrderId)       INCLUDE (ProductCode, Quantity, UnitPrice);
GO
SET STATISTICS IO ON; SET STATISTICS TIME ON;
DECLARE @c INT = (SELECT TOP 1 CustomerId FROM dbo.Orders WHERE Status IN ('NEW','PAID') GROUP BY CustomerId ORDER BY COUNT(*) DESC, CustomerId); -- a busy customer
SET STATISTICS IO ON; SET STATISTICS TIME ON;
PRINT '=== AFTER: composite + covering indexes -> seeks + nested loops ===';
SELECT o.OrderId,o.OrderDate,o.Status,i.ProductCode,i.Quantity,i.UnitPrice
FROM dbo.Orders o JOIN dbo.OrderItems i ON i.OrderId=o.OrderId
WHERE o.CustomerId=@c AND o.Status IN ('NEW','PAID') ORDER BY o.OrderDate DESC;
GO
SET STATISTICS IO OFF; SET STATISTICS TIME OFF;
-- Diagnostics: index usage (find unused / over-indexed tables) and missing-index suggestions
SELECT OBJECT_NAME(i.object_id) tbl, i.name idx, ISNULL(u.user_seeks,0) seeks, ISNULL(u.user_scans,0) scans, ISNULL(u.user_updates,0) updates
FROM sys.indexes i LEFT JOIN sys.dm_db_index_usage_stats u ON u.object_id=i.object_id AND u.index_id=i.index_id AND u.database_id=DB_ID()
WHERE OBJECTPROPERTY(i.object_id,'IsUserTable')=1 AND i.name IS NOT NULL ORDER BY tbl, idx;
SELECT TOP 5 d.statement AS [table], d.equality_columns, d.inequality_columns, d.included_columns, s.avg_user_impact
FROM sys.dm_db_missing_index_details d JOIN sys.dm_db_missing_index_groups g ON g.index_handle=d.index_handle
JOIN sys.dm_db_missing_index_group_stats s ON s.group_handle=g.index_group_handle ORDER BY s.avg_user_impact DESC;
GO
