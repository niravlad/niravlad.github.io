# Demo 2 - Business Management API

ASP.NET Core (.NET 10) Web API with customer and employee management, JWT authentication with roles, EF Core on SQL Server and Swagger UI.

## Run
```bash
cd BusinessApi
dotnet run --urls http://localhost:5099      # Development environment
```
Open <http://localhost:5099/swagger>. The database (`BusinessApiDemo` on LocalDB) is created and seeded on first start with 25 customers, 12 employees and one admin.

**Demo login (Development only):** `admin` / `Admin#Demo2026` - defined in `appsettings.Development.json`. Call `POST /api/auth/login`, then press **Authorize** in Swagger and paste the token.

## Endpoints
| Method | Route | Access |
|--------|-------|--------|
| POST | `/api/auth/login` | anonymous |
| POST | `/api/auth/register` | Admin |
| GET | `/api/customers` (search, city, paging) , `/{id}` | any signed-in user |
| POST / PUT | `/api/customers` | Admin, Manager |
| DELETE | `/api/customers/{id}` (soft delete) | Admin |
| GET | `/api/employees` , `/{id}` | Admin, Manager (salary only visible to Admin) |
| POST / PUT / DELETE | `/api/employees` | Admin |

## Design notes
- Passwords are hashed with ASP.NET Identity `PasswordHasher` (PBKDF2); login returns the same error for unknown user and wrong password.
- DTOs with validation attributes; invalid input returns RFC 7807 `400`, duplicate e-mail returns `409`, role violations `403`.
- Unique indexes on e-mail, `AsNoTracking` reads, server-side paging capped at 100.
- Secrets: `appsettings.json` ships with an **empty** `Jwt:Key` and admin password, so the app refuses to start outside Development until they are supplied (user-secrets or environment variables `Jwt__Key`, `Seed__AdminPassword`). The values in `appsettings.Development.json` are throw-away demo values.
- Schema is created with `EnsureCreated` to keep the demo one-command; a real system would use EF migrations.

## Verified behaviour
Tested against LocalDB: 401 without token / with wrong password, 201 create, 409 duplicate, 400 validation, Viewer 403 on write and on employees, Manager sees `salary: null`, Manager 403 on delete, Admin 204 on delete.
