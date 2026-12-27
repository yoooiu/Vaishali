using System.Globalization;
using Microsoft.EntityFrameworkCore;
using VaishaliHolidays.Api.Data;
using VaishaliHolidays.Api.Features.Admin;

namespace VaishaliHolidays.Api.Features.Tours;

public static class ToursEndpoints
{
    public static void MapToursEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/tours");

        // Public: published tours only. With an admin token, all tours are returned.
        group.MapGet("", async (AppDbContext db, HttpContext http, AdminTokenService sessions) =>
        {
            var query = db.Tours.AsNoTracking();
            var token = AdminAuth.GetToken(http);
            var isAdmin = sessions.IsValid(token) && !await TokenRevocation.IsRevokedAsync(token, db);
            if (!isAdmin)
            {
                query = query.Where(tour => tour.Published);
            }

            return Results.Ok(await query
                .OrderBy(tour => tour.SortOrder)
                .ToListAsync());
        });

        group.MapGet("/{id}", async (string id, AppDbContext db, HttpContext http, AdminTokenService sessions) =>
        {
            var query = db.Tours.AsNoTracking().Where(item => item.Id == id);
            var token = AdminAuth.GetToken(http);
            var isAdmin = sessions.IsValid(token) && !await TokenRevocation.IsRevokedAsync(token, db);
            if (!isAdmin)
            {
                query = query.Where(item => item.Published);
            }

            var tour = await query.FirstOrDefaultAsync();
            return tour is null ? Results.NotFound() : Results.Ok(tour);
        });

        group.MapPost("", async (CreateTourRequest request, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Title) ||
                request.Days < 1 ||
                request.Group < 1 ||
                request.Price < 0)
            {
                return Results.BadRequest(new { error = "Title, days, group size and price are required." });
            }

            var title = request.Title.Trim();
            var category = string.IsNullOrWhiteSpace(request.Category) ? "Mountain escapes" : request.Category.Trim();
            var summary = (request.Summary ?? "").Trim();
            var departures = (request.Departures ?? [])
                .Where(date => !string.IsNullOrWhiteSpace(date))
                .Select(date => date.Trim())
                .ToList();
            var seats = request.Seats ?? [];
            var defaultImage = DefaultImage(category);
            var imagePath = defaultImage.Path;
            var imageLarge = defaultImage.LargePath;
            var imageW = defaultImage.W;
            var imageH = defaultImage.H;
            if (!string.IsNullOrWhiteSpace(request.Image))
            {
                var customImage = request.Image.Trim();
                if (customImage.Length > 300)
                {
                    return Results.BadRequest(new { error = "Image link is too long." });
                }
                var paths = ImagePaths(customImage);
                imagePath = paths.Path;
                imageLarge = paths.LargePath;
                imageW = 800;
                imageH = 533;
            }

            var tour = new Tour
            {
                Id = NewTourId(title, db),
                Title = title,
                Location = (request.Location ?? "").Trim(),
                Category = category,
                Days = request.Days,
                Price = request.Price,
                Rating = 0,
                Reviews = 0,
                Badge = "New",
                Group = request.Group,
                Departures = departures,
                Seats = departures
                    .Select((_, index) => index < seats.Count ? Math.Max(0, seats[index]) : 0)
                    .ToList(),
                Months = MonthsFrom(departures),
                Image = imagePath,
                ImageLarge = imageLarge,
                ImageW = imageW,
                ImageH = imageH,
                ImageAlt = title,
                Summary = summary,
                Description = string.IsNullOrWhiteSpace(request.Description) ? summary : request.Description.Trim(),
                Highlights = (request.Highlights ?? [])
                    .Where(item => !string.IsNullOrWhiteSpace(item))
                    .Select(item => item.Trim())
                    .ToList(),
                Included = (request.Included ?? [])
                    .Where(item => !string.IsNullOrWhiteSpace(item))
                    .Select(item => item.Trim())
                    .ToList(),
                Published = request.Published,
                SortOrder = db.Tours.Any() ? db.Tours.Max(item => item.SortOrder) + 1 : 0,
            };

            db.Tours.Add(tour);
            await db.SaveChangesAsync();
            return Results.Created($"/api/tours/{tour.Id}", tour);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapPut("/{id}", async (string id, UpdateTourRequest request, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Title) ||
                request.Days < 1 ||
                request.Group < 1 ||
                request.Price < 0)
            {
                return Results.BadRequest(new { error = "Title, days, group size and price are required." });
            }

            var tour = await db.Tours.FindAsync(id);
            if (tour is null)
            {
                return Results.NotFound();
            }

            var departures = (request.Departures ?? [])
                .Where(date => !string.IsNullOrWhiteSpace(date))
                .Select(date => date.Trim())
                .ToList();
            var seats = request.Seats ?? [];

            if (!string.IsNullOrWhiteSpace(request.Image))
            {
                var customImage = request.Image.Trim();
                if (customImage.Length > 300)
                {
                    return Results.BadRequest(new { error = "Image link is too long." });
                }
                var paths = ImagePaths(customImage);
                tour.Image = paths.Path;
                tour.ImageLarge = paths.LargePath;
                tour.ImageW = 800;
                tour.ImageH = 533;
            }

            tour.Title = request.Title.Trim();
            if (!string.IsNullOrWhiteSpace(request.Location))
            {
                tour.Location = request.Location.Trim();
            }
            tour.Category = string.IsNullOrWhiteSpace(request.Category) ? tour.Category : request.Category.Trim();
            tour.Summary = (request.Summary ?? "").Trim();
            if (request.Description is not null)
            {
                tour.Description = request.Description.Trim();
            }
            tour.Highlights = (request.Highlights ?? [])
                .Where(item => !string.IsNullOrWhiteSpace(item))
                .Select(item => item.Trim())
                .ToList();
            if (request.Included is not null)
            {
                tour.Included = request.Included
                    .Where(item => !string.IsNullOrWhiteSpace(item))
                    .Select(item => item.Trim())
                    .ToList();
            }
            tour.Departures = departures;
            tour.Seats = departures
                .Select((_, index) => index < seats.Count ? Math.Max(0, seats[index]) : 0)
                .ToList();
            tour.Price = request.Price;
            tour.Days = request.Days;
            tour.Group = request.Group;
            tour.Published = request.Published;

            await db.SaveChangesAsync();
            return Results.Ok(tour);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapDelete("/{id}", async (string id, AppDbContext db) =>
        {
            var tour = await db.Tours.FindAsync(id);
            if (tour is null)
            {
                return Results.NotFound();
            }

            db.Tours.Remove(tour);
            await db.SaveChangesAsync();
            return Results.NoContent();
        })
            .AddEndpointFilter<AdminOnlyFilter>();
    }

    private static string NewTourId(string title, AppDbContext db)
    {
        var slug = new string(title.ToLowerInvariant()
            .Select(ch => char.IsLetterOrDigit(ch) ? ch : '-')
            .ToArray());
        slug = string.Join('-', slug.Split('-', StringSplitOptions.RemoveEmptyEntries));
        if (slug.Length > 80)
        {
            slug = slug[..80].TrimEnd('-');
        }

        if (string.IsNullOrEmpty(slug))
        {
            slug = "tour";
        }

        var id = slug;
        for (var number = 2; db.Tours.Any(item => item.Id == id); number++)
        {
            id = $"{slug}-{number}";
        }

        return id;
    }

    private static List<int> MonthsFrom(List<string> departures)
    {
        var months = new List<int>();
        foreach (var date in departures)
        {
            if (DateTime.TryParse(date, CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsed) &&
                !months.Contains(parsed.Month))
            {
                months.Add(parsed.Month);
            }
        }

        return months.Count > 0 ? months.OrderBy(month => month).ToList() : Enumerable.Range(1, 12).ToList();
    }

    private static (string Path, string LargePath) ImagePaths(string image) => image.EndsWith("-800.webp", StringComparison.OrdinalIgnoreCase)
        ? (image[..^"-800.webp".Length] + "-600.webp", image)
        : (image, image);

    private static (string Path, string LargePath, int W, int H) DefaultImage(string category) => category switch
    {
        "Culture & heritage" => ("/images/kathmandu-600.webp", "/images/kathmandu-800.webp", 800, 533),
        "Wild adventures" => ("/images/chitwan-600.webp", "/images/chitwan-800.webp", 800, 533),
        "Slow escapes" => ("/images/ilam-600.webp", "/images/ilam-800.webp", 800, 533),
        "Mountain escapes" => ("/images/poonhill-600.webp", "/images/poonhill-800.webp", 800, 533),
        _ => ("/images/pokhara-600.webp", "/images/pokhara-800.webp", 800, 505),
    };
}
