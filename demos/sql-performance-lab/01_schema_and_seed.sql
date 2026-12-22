/* Demo 1 - SQL Performance Lab : schema + 100k+ row seed (SQL Server 2016+) */
IF DB_ID('PerfLab') IS NOT NULL BEGIN ALTER DATABASE PerfLab SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE PerfLab; END
GO
CREATE DATABASE PerfLab;
GO
USE PerfLab;
GO
CREATE TABLE dbo.Customers(
    CustomerId INT IDENTITY PRIMARY KEY,
    FullName   NVARCHAR(100) NOT NULL,
    Email      NVARCHAR(150) NOT NULL,
    City       NVARCHAR(50)  NOT NULL,
    CreatedAt  DATETIME2     NOT NULL);
CREATE TABLE dbo.Orders(
    OrderId     INT IDENTITY PRIMARY KEY,
    CustomerId  INT NOT NULL REFERENCES dbo.Customers(CustomerId),
    OrderDate   DATETIME2 NOT NULL,
    Status      VARCHAR(12) NOT NULL,
    TotalAmount DECIMAL(12,2) NOT NULL);
CREATE TABLE dbo.OrderItems(
    OrderItemId INT IDENTITY PRIMARY KEY,
    OrderId     INT NOT NULL REFERENCES dbo.Orders(OrderId),
    ProductCode VARCHAR(20) NOT NULL,
    Quantity    INT NOT NULL,
    UnitPrice   DECIMAL(10,2) NOT NULL);
GO
-- Numbers helper: 1..N without loops
DECLARE @cust INT = 20000, @ord INT = 200000, @items INT = 400000;
;WITH n AS (SELECT TOP (@cust) ROW_NUMBER() OVER (ORDER BY (SELECT 1)) AS i FROM sys.all_objects a CROSS JOIN sys.all_objects b)
INSERT dbo.Customers(FullName,Email,City,CreatedAt)
SELECT CONCAT('Customer ',i), CONCAT('user',i,'@example.com'),
       CHOOSE(i%8+1,'Surat','Mumbai','Delhi','Pune','Ahmedabad','Bengaluru','Chennai','Kolkata'),
       DATEADD(DAY,-(i%1500),SYSDATETIME()) FROM n;

;WITH n AS (SELECT TOP (@ord) ROW_NUMBER() OVER (ORDER BY (SELECT 1)) AS i FROM sys.all_objects a CROSS JOIN sys.all_objects b CROSS JOIN (SELECT TOP 4 1 x FROM sys.all_objects) c)
INSERT dbo.Orders(CustomerId,OrderDate,Status,TotalAmount)
SELECT (ABS(CHECKSUM(NEWID()))%@cust)+1,
       DATEADD(MINUTE,-(ABS(CHECKSUM(NEWID()))%(60*24*1095)),SYSDATETIME()),
       CHOOSE(i%5+1,'NEW','PAID','SHIPPED','DELIVERED','CANCELLED'),
       CAST((ABS(CHECKSUM(NEWID()))%500000)/100.0 AS DECIMAL(12,2)) FROM n;

;WITH n AS (SELECT TOP (@items) ROW_NUMBER() OVER (ORDER BY (SELECT 1)) AS i FROM sys.all_objects a CROSS JOIN sys.all_objects b CROSS JOIN (SELECT TOP 8 1 x FROM sys.all_objects) c)
INSERT dbo.OrderItems(OrderId,ProductCode,Quantity,UnitPrice)
SELECT (ABS(CHECKSUM(NEWID()))%@ord)+1, CONCAT('SKU-',ABS(CHECKSUM(NEWID()))%500),
       (ABS(CHECKSUM(NEWID()))%9)+1, CAST((ABS(CHECKSUM(NEWID()))%20000)/100.0 AS DECIMAL(10,2)) FROM n;
GO
SELECT 'Customers' t, COUNT(*) n FROM dbo.Customers UNION ALL SELECT 'Orders',COUNT(*) FROM dbo.Orders UNION ALL SELECT 'OrderItems',COUNT(*) FROM dbo.OrderItems;
