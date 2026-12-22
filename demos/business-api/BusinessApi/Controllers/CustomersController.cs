using BusinessApi.Data;
using BusinessApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BusinessApi.Controllers;

[ApiController, Route("api/customers"), Authorize]
public class CustomersController(AppDbContext db) : ControllerBase
{
    /// <summary>List customers with search, paging and sorting.</summary>
    [HttpGet]
    public async Task<ActionResult<PagedResult<Customer>>> List(string? search, string? city, int page = 1, int pageSize = 20, bool includeInactive = false)
    {
        page = Math.Max(page, 1); pageSize = Math.Clamp(pageSize, 1, 100);
        var q = db.Customers.AsNoTracking().AsQueryable();
        if (!includeInactive) q = q.Where(c => c.IsActive);
        if (!string.IsNullOrWhiteSpace(search)) q = q.Where(c => c.Name.Contains(search) || c.Email.Contains(search) || (c.Company != null && c.Company.Contains(search)));
        if (!string.IsNullOrWhiteSpace(city)) q = q.Where(c => c.City == city);
        var total = await q.CountAsync();
        var items = await q.OrderBy(c => c.Name).ThenBy(c => c.Id).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return new PagedResult<Customer>(items, page, pageSize, total);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Customer>> Get(int id) =>
        await db.Customers.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id) is { } c ? c : NotFound();

    [HttpPost, Authorize(Roles = $"{Roles.Admin},{Roles.Manager}")]
    public async Task<ActionResult<Customer>> Create(CustomerUpsert dto)
    {
        if (await db.Customers.AnyAsync(c => c.Email == dto.Email)) return Conflict(new ProblemDetails { Title = "A customer with this e-mail already exists." });
        var c = new Customer { Name = dto.Name, Email = dto.Email, Phone = dto.Phone, Company = dto.Company, City = dto.City, IsActive = dto.IsActive };
        db.Customers.Add(c);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = c.Id }, c);
    }

    [HttpPut("{id:int}"), Authorize(Roles = $"{Roles.Admin},{Roles.Manager}")]
    public async Task<ActionResult<Customer>> Update(int id, CustomerUpsert dto)
    {
        var c = await db.Customers.FindAsync(id);
        if (c is null) return NotFound();
        if (await db.Customers.AnyAsync(x => x.Email == dto.Email && x.Id != id)) return Conflict(new ProblemDetails { Title = "A customer with this e-mail already exists." });
        (c.Name, c.Email, c.Phone, c.Company, c.City, c.IsActive) = (dto.Name, dto.Email, dto.Phone, dto.Company, dto.City, dto.IsActive);
        await db.SaveChangesAsync();
        return c;
    }

    /// <summary>Soft-deletes (deactivates) the customer so history is preserved.</summary>
    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id)
    {
        var c = await db.Customers.FindAsync(id);
        if (c is null) return NotFound();
        c.IsActive = false;
        await db.SaveChangesAsync();
        return NoContent();
    }
}
