using BusinessApi.Data;
using BusinessApi.Models;
using BusinessApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BusinessApi.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(AppDbContext db, TokenService tokens) : ControllerBase
{
    private readonly PasswordHasher<AppUser> _hasher = new();

    /// <summary>Exchange credentials for a JWT bearer token.</summary>
    [HttpPost("login"), AllowAnonymous]
    [ProducesResponseType<LoginResponse>(200), ProducesResponseType(401)]
    public async Task<IActionResult> Login(LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.UserName == req.UserName);
        // Same response for unknown user / bad password: no user enumeration
        if (user is null || _hasher.VerifyHashedPassword(user, user.PasswordHash, req.Password) == PasswordVerificationResult.Failed)
            return Unauthorized(new ProblemDetails { Title = "Invalid user name or password." });
        var (token, expires) = tokens.Create(user);
        return Ok(new LoginResponse(token, expires, user.Role));
    }

    /// <summary>Create a user (Admin only).</summary>
    [HttpPost("register"), Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(201), ProducesResponseType(400), ProducesResponseType(409)]
    public async Task<IActionResult> Register(RegisterRequest req)
    {
        if (!Roles.All.Contains(req.Role)) return BadRequest(new ProblemDetails { Title = $"Role must be one of: {string.Join(", ", Roles.All)}" });
        if (await db.Users.AnyAsync(u => u.UserName == req.UserName)) return Conflict(new ProblemDetails { Title = "User name already exists." });
        var user = new AppUser { UserName = req.UserName, Role = req.Role };
        user.PasswordHash = _hasher.HashPassword(user, req.Password);
        db.Users.Add(user);
        await db.SaveChangesAsync();
        return StatusCode(201, new { user.Id, user.UserName, user.Role });
    }
}
