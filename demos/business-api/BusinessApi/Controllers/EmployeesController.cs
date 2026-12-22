using BusinessApi.Data;
using BusinessApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BusinessApi.Controllers;

[ApiController, Route("api/employees"), Authorize(Roles = $"{Roles.Admin},{Roles.Manager}")]
public class EmployeesController(AppDbContext db) : ControllerBase
{
    private bool IsAdmin => User.IsInRole(Roles.Admin);
    private EmployeeView View(Employee e) => new(e.Id, e.FullName, e.Email, e.Department, e.JobTitle, IsAdmin ? e.Salary : null, e.HireDate, e.IsActive);

    /// <summary>List employees (Manager or Admin). Salary is only returned to Admin.</summary>
    [HttpGet]
    public async Task<ActionResult<PagedResult<EmployeeView>>> List(string? department, string? search, int page = 1, int pageSize = 20)
    {
        page = Math.Max(page, 1); pageSize = Math.Clamp(pageSize, 1, 100);
        var q = db.Employees.AsNoTracking().Where(e => e.IsActive);
        if (!string.IsNullOrWhiteSpace(department)) q = q.Where(e => e.Department == department);
        if (!string.IsNullOrWhiteSpace(search)) q = q.Where(e => e.FullName.Contains(search) || e.Email.Contains(search));
        var total = await q.CountAsync();
        var rows = await q.OrderBy(e => e.FullName).ThenBy(e => e.Id).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return new PagedResult<EmployeeView>(rows.Select(View).ToList(), page, pageSize, total);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<EmployeeView>> Get(int id) =>
        await db.Employees.AsNoTracking().FirstOrDefaultAsync(e => e.Id == id) is { } e ? View(e) : NotFound();

    [HttpPost, Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<EmployeeView>> Create(EmployeeUpsert dto)
    {
        if (await db.Employees.AnyAsync(e => e.Email == dto.Email)) return Conflict(new ProblemDetails { Title = "An employee with this e-mail already exists." });
        var e = new Employee { FullName = dto.FullName, Email = dto.Email, Department = dto.Department, JobTitle = dto.JobTitle, Salary = dto.Salary, HireDate = dto.HireDate, IsActive = dto.IsActive };
        db.Employees.Add(e);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = e.Id }, View(e));
    }

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<EmployeeView>> Update(int id, EmployeeUpsert dto)
    {
        var e = await db.Employees.FindAsync(id);
        if (e is null) return NotFound();
        if (await db.Employees.AnyAsync(x => x.Email == dto.Email && x.Id != id)) return Conflict(new ProblemDetails { Title = "An employee with this e-mail already exists." });
        (e.FullName, e.Email, e.Department, e.JobTitle, e.Salary, e.HireDate, e.IsActive) = (dto.FullName, dto.Email, dto.Department, dto.JobTitle, dto.Salary, dto.HireDate, dto.IsActive);
        await db.SaveChangesAsync();
        return View(e);
    }

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id)
    {
        var e = await db.Employees.FindAsync(id);
        if (e is null) return NotFound();
        e.IsActive = false;
        await db.SaveChangesAsync();
        return NoContent();
    }
}
