# Technical Demonstrations

Three self-contained, runnable demos. Each one was executed against SQL Server 2019 (LocalDB) and the numbers quoted in the READMEs come from those runs.

| Demo | Folder | What it proves |
|------|--------|----------------|
| 1. SQL Performance Lab | [sql-performance-lab](sql-performance-lab) | Query tuning, execution plans, indexing, stored procedure refactoring on 620,000 rows |
| 2. Business Management API | [business-api](business-api) | ASP.NET Core Web API, JWT auth + roles, EF Core + SQL Server, Swagger |
| 3. Database Synchronization | [database-sync](database-sync) | Incremental insert/update sync, duplicate handling, error logging, reconciliation |

**Requirements:** SQL Server (LocalDB is enough, `sqlcmd` for the scripts) and the .NET 10 SDK for Demo 2.
All data is synthetic; no client or production data is used.
