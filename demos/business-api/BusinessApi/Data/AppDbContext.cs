using BusinessApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace BusinessApi.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<AppUser> Users => Set<AppUser>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Customer>(e =>
        {
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Name).HasMaxLength(100);
            e.Property(x => x.Email).HasMaxLength(150);
            e.Property(x => x.Phone).HasMaxLength(30);
            e.Property(x => x.Company).HasMaxLength(100);
            e.Property(x => x.City).HasMaxLength(60);
            e.HasIndex(x => x.Name);
        });
        b.Entity<Employee>(e =>
        {
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Salary).HasPrecision(12, 2);
            e.Property(x => x.FullName).HasMaxLength(100);
            e.Property(x => x.Email).HasMaxLength(150);
            e.Property(x => x.Department).HasMaxLength(60);
            e.Property(x => x.JobTitle).HasMaxLength(80);
            e.HasIndex(x => x.Department);
        });
        b.Entity<AppUser>(e =>
        {
            e.HasIndex(x => x.UserName).IsUnique();
            e.Property(x => x.UserName).HasMaxLength(50);
            e.Property(x => x.Role).HasMaxLength(20);
        });
    }

    /// <summary>Creates the schema (EnsureCreated) and seeds an admin + sample data on first run.</summary>
    public static async Task InitializeAsync(IServiceProvider sp, IConfiguration cfg)
    {
        var db = sp.GetRequiredService<AppDbContext>();
        await db.Database.EnsureCreatedAsync();
        if (!await db.Users.AnyAsync())
        {
            var hasher = new PasswordHasher<AppUser>();
            var admin = new AppUser { UserName = cfg["Seed:AdminUserName"] ?? "admin", Role = Roles.Admin };
            admin.PasswordHash = hasher.HashPassword(admin, cfg["Seed:AdminPassword"] ?? throw new InvalidOperationException("Seed:AdminPassword is not configured."));
            db.Users.Add(admin);
        }
        if (!await db.Customers.AnyAsync())
        {
            string[] cities = ["Surat", "Mumbai", "Pune", "Ahmedabad", "Delhi"];
            db.Customers.AddRange(Enumerable.Range(1, 25).Select(i => new Customer
            {
                Name = $"Sample Customer {i}", Email = $"customer{i}@example.com", Phone = $"+91 90000 {i:00000}",
                Company = $"Company {i}", City = cities[i % cities.Length]
            }));
        }
        if (!await db.Employees.AnyAsync())
        {
            string[] depts = ["Engineering", "Sales", "Finance", "Operations"];
            db.Employees.AddRange(Enumerable.Range(1, 12).Select(i => new Employee
            {
                FullName = $"Sample Employee {i}", Email = $"employee{i}@example.com", Department = depts[i % depts.Length],
                JobTitle = "Associate", Salary = 400000 + i * 25000, HireDate = DateTime.UtcNow.Date.AddDays(-30 * i)
            }));
        }
        await db.SaveChangesAsync();
    }
}
