using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;

namespace VaishaliHolidays.Api.Features.Admin;

public class AdminOptions
{
    public string Username { get; set; } = "admin";
    public string Password { get; set; } = "vaishali123";
    public string TokenKey { get; set; } = "vaishali-local-dev-token-key-change-this-on-the-server";
}

public record AdminLoginRequest(string Username, string Password);
public record AdminLoginResponse(string Token, string Username);

// The token is signed with Admin:TokenKey, so logins survive an app restart.
public class AdminTokenService(IOptions<AdminOptions> options)
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromHours(12);

    public string Create(string username)
    {
        var expires = DateTimeOffset.UtcNow.Add(Lifetime).ToUnixTimeSeconds();
        var payload = $"{username}:{expires}";
        return Base64Url(Encoding.UTF8.GetBytes(payload)) + "." + Sign(payload);
    }

    public bool IsValid(string? token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return false;
        }

        var parts = token.Split('.');
        if (parts.Length != 2)
        {
            return false;
        }

        string payload;
        try
        {
            payload = Encoding.UTF8.GetString(FromBase64Url(parts[0]));
        }
        catch (FormatException)
        {
            return false;
        }

        var expected = Sign(payload);
        if (!CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(expected),
                Encoding.UTF8.GetBytes(parts[1])))
        {
            return false;
        }

        var separator = payload.LastIndexOf(':');
        if (separator < 0 || !long.TryParse(payload[(separator + 1)..], out var expires))
        {
            return false;
        }

        return DateTimeOffset.FromUnixTimeSeconds(expires) > DateTimeOffset.UtcNow;
    }

    private string Sign(string payload)
    {
        var key = Encoding.UTF8.GetBytes(options.Value.TokenKey);
        var hash = HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(payload));
        return Base64Url(hash);
    }

    private static string Base64Url(byte[] bytes) =>
        Convert.ToBase64String(bytes).Replace("+", "-").Replace("/", "_").TrimEnd('=');

    private static byte[] FromBase64Url(string value)
    {
        var padded = value.Replace("-", "+").Replace("_", "/");
        padded = padded.PadRight(padded.Length + (4 - padded.Length % 4) % 4, '=');
        return Convert.FromBase64String(padded);
    }
}

public static class AdminAuth
{
    public static string? GetToken(HttpContext http)
    {
        var header = http.Request.Headers.Authorization.ToString();
        if (header.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            return header["Bearer ".Length..].Trim();
        }

        return null;
    }
}

public sealed class AdminOnlyFilter(AdminTokenService tokens) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        if (!tokens.IsValid(AdminAuth.GetToken(context.HttpContext)))
        {
            return Results.Json(new { error = "Admin login required." }, statusCode: StatusCodes.Status401Unauthorized);
        }

        return await next(context);
    }
}

public static class AdminAuthEndpoints
{
    public static void MapAdminAuthEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/admin");

        group.MapPost("/login", (AdminLoginRequest request, IOptions<AdminOptions> options, AdminTokenService tokens) =>
        {
            var admin = options.Value;
            if (!string.Equals(request.Username?.Trim(), admin.Username, StringComparison.Ordinal) ||
                !string.Equals(request.Password, admin.Password, StringComparison.Ordinal))
            {
                return Results.Json(new { error = "Wrong username or password." }, statusCode: StatusCodes.Status401Unauthorized);
            }

            return Results.Ok(new AdminLoginResponse(tokens.Create(admin.Username), admin.Username));
        });

        // The token is signed, not stored on the server. The browser deletes it on log out.
        group.MapPost("/logout", () => Results.NoContent());

        group.MapGet("/me", () => Results.Ok(new { admin = true }))
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapPost("/uploads", async (IFormFile file, IWebHostEnvironment env, HttpContext http) =>
        {
            if (file is null || file.Length == 0)
            {
                return Results.BadRequest(new { error = "Choose an image file." });
            }
            if (file.Length > 5 * 1024 * 1024)
            {
                return Results.BadRequest(new { error = "Image must be 5 MB or smaller." });
            }

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (extension is not (".jpg" or ".jpeg" or ".png" or ".webp" or ".gif"))
            {
                return Results.BadRequest(new { error = "Use a JPG, PNG, WEBP or GIF image." });
            }

            var uploadsRoot = Path.Combine(env.ContentRootPath, "wwwroot", "uploads");
            Directory.CreateDirectory(uploadsRoot);
            var fileName = $"{Guid.NewGuid():N}{extension}";
            await using (var stream = File.Create(Path.Combine(uploadsRoot, fileName)))
            {
                await file.CopyToAsync(stream);
            }

            var scheme = http.Request.Headers["X-Forwarded-Proto"].FirstOrDefault() ?? http.Request.Scheme;
            var host = http.Request.Host.Host;
            if (scheme == "http" && host != "127.0.0.1" && host != "localhost")
            {
                scheme = "https";
            }
            var url = $"{scheme}://{http.Request.Host}/uploads/{fileName}";
            return Results.Ok(new { url });
        })
            .AddEndpointFilter<AdminOnlyFilter>()
            .DisableAntiforgery();
    }
}
