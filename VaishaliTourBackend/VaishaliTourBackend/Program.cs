using Microsoft.EntityFrameworkCore;
using VaishaliTourBackend.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Default")));


builder.Services.AddControllers();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await DbSeeder.SeedAsync(db);
}

app.MapGet("/api/health", async (AppDbContext db) => new
{
    ok = true,
    tours = await db.Tours.CountAsync(),
    departures = await db.Departures.CountAsync(),
    bookings = await db.Bookings.CountAsync()
});

app.MapControllers();
app.Run();