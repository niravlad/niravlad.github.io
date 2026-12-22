using System.ComponentModel.DataAnnotations;

namespace BusinessApi.Models;

public record LoginRequest([Required] string UserName, [Required] string Password);
public record LoginResponse(string AccessToken, DateTime ExpiresAtUtc, string Role);
public record RegisterRequest([Required, StringLength(50, MinimumLength = 3)] string UserName,
                              [Required, StringLength(100, MinimumLength = 8)] string Password,
                              [Required] string Role);

public record CustomerUpsert(
    [Required, StringLength(100)] string Name,
    [Required, EmailAddress, StringLength(150)] string Email,
    [Phone, StringLength(30)] string? Phone,
    [StringLength(100)] string? Company,
    [StringLength(60)] string? City,
    bool IsActive = true);

public record EmployeeUpsert(
    [Required, StringLength(100)] string FullName,
    [Required, EmailAddress, StringLength(150)] string Email,
    [Required, StringLength(60)] string Department,
    [Required, StringLength(80)] string JobTitle,
    [Range(0, 100000000)] decimal Salary,
    DateTime HireDate,
    bool IsActive = true);

// Salary is nullable so non-admin callers never receive it
public record EmployeeView(int Id, string FullName, string Email, string Department, string JobTitle, decimal? Salary, DateTime HireDate, bool IsActive);

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}
