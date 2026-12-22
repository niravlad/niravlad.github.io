# Demo 1 - SQL Performance Lab

A generated database (`PerfLab`) with **620,000 rows**: 20,000 customers, 200,000 orders, 400,000 order items.
It shows slow vs optimized queries, execution-plan differences, index design and a stored procedure rewrite.

## Run
```bash
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -C -i 01_schema_and_seed.sql
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -C -i 02_slow_vs_optimized.sql
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -C -i 03_index_optimization.sql
sqlcmd -S "(localdb)\MSSQLLocalDB" -E -C -i 04_stored_procedure_improvements.sql
```
For the execution-plan comparison open `02` / `03` in SSMS or Azure Data Studio and enable **Include Actual Execution Plan** (Ctrl+M).

## Results (logical reads from `SET STATISTICS IO`)

| Scenario | Slow version | Optimized version | Plan change |
|----------|-------------|-------------------|-------------|
| A. Date filter | `YEAR(OrderDate)=2025 AND MONTH(...)=6` - **673 reads** | `OrderDate >= '2025-06-01' AND < '2025-07-01'` - **22 reads** | Index Scan -> Index Seek |
| B. Text search | `LIKE '%user19999@%'` - **142 reads** | `LIKE 'user19999@%'` - **5 reads** | Scan -> Seek |
| C. Implicit conversion | `NVARCHAR` parameter vs `VARCHAR` column - **1,035 reads** | Matching `VARCHAR` parameter - **6 reads** | Scan + CONVERT_IMPLICIT -> Seek |
| Index design (03) | Clustered PKs only - **3,134 reads** (Orders 1,104 + OrderItems 2,030), hash join | Composite + covering indexes - **58 reads** (6 + 52), nested loops | ~54x fewer reads |
| Stored procedure (04) | Cursor + scalar UDF (one query per customer) - **2,787 ms** | One set-based statement - **149 ms** | ~18.7x faster, 0 mismatched rows |

## What each script teaches
- **02** - SARGability, leading wildcards, implicit conversions. These are *query-writing* faults: the supporting indexes already exist, the queries just cannot use them.
- **03** - composite index key order (`CustomerId, Status`), `INCLUDE` columns for covering, before/after measurement, plus DMV queries for index usage and missing-index suggestions.
- **04** - replacing a cursor and scalar UDF with a set-based `OUTER APPLY`, adding `TRY/CATCH`, `XACT_ABORT` and a transaction, and proving both procedures return identical results.

Timings vary by machine and cache state; logical reads are the stable metric. Data is random, so exact numbers shift slightly between seeds.
