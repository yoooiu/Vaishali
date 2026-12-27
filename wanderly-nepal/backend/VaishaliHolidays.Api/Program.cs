using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using VaishaliHolidays.Api.Data;
using VaishaliHolidays.Api.Features.Admin;
using VaishaliHolidays.Api.Features.Bookings;
using VaishaliHolidays.Api.Features.Categories;
using VaishaliHolidays.Api.Features.Collections;
using VaishaliHolidays.Api.Features.Reviews;
using VaishaliHolidays.Api.Features.Tours;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.Configure<AdminOptions>(builder.Configuration.GetSection("Admin"));
builder.Services.AddSingleton<AdminTokenService>();
builder.Services.AddSingleton<LoginThrottle>();
builder.Services.AddSingleton<PublicFormThrottle>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "https://aquanepal-demo.runasp.net",
                "https://wanderly-nepal-h5c8uw.freebuff.site")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
    BookingSeed.Seed(db);
    TourSeed.Seed(db);
    CollectionSeed.Seed(db);
    CategorySeed.Seed(db);
}

app.Use(async (context, next) =>
{
    context.Response.Headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'";
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "no-referrer";
    await next();
});

app.UseCors("Frontend");

var uploadsRoot = Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads");
Directory.CreateDirectory(uploadsRoot);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsRoot),
    RequestPath = "/uploads",
});

app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));
app.MapAdminAuthEndpoints();
app.MapBookingsEndpoints();
app.MapToursEndpoints();
app.MapReviewsEndpoints();
app.MapCollectionsEndpoints();
app.MapCategoriesEndpoints();

app.Run();
