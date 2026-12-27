using Microsoft.EntityFrameworkCore;
using VaishaliHolidays.Api.Data;
using VaishaliHolidays.Api.Features.Admin;

namespace VaishaliHolidays.Api.Features.Collections;

public static class CollectionsEndpoints
{
    public static void MapCollectionsEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/collections");

        group.MapGet("", async (AppDbContext db, HttpContext http, AdminTokenService sessions) =>
        {
            var token = AdminAuth.GetToken(http);
            var isAdmin = sessions.IsValid(token) && !await TokenRevocation.IsRevokedAsync(token, db);
            var query = db.Collections.AsNoTracking();
            if (!isAdmin)
            {
                query = query.Where(collection => collection.Published);
            }

            return Results.Ok(await query
                .OrderBy(collection => collection.SortOrder)
                .ToListAsync());
        });

        group.MapGet("/{id}", async (string id, AppDbContext db, HttpContext http, AdminTokenService sessions) =>
        {
            var token = AdminAuth.GetToken(http);
            var isAdmin = sessions.IsValid(token) && !await TokenRevocation.IsRevokedAsync(token, db);
            var query = db.Collections.AsNoTracking().Where(item => item.Id == id);
            if (!isAdmin)
            {
                query = query.Where(item => item.Published);
            }

            var collection = await query.FirstOrDefaultAsync();
            return collection is null ? Results.NotFound() : Results.Ok(collection);
        });

        group.MapPost("", async (CreateCollectionRequest request, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.BadRequest(new { error = "Collection name is required." });
            }

            var name = request.Name.Trim();
            var collection = new Collection
            {
                Id = NewCollectionId(name, db),
                Name = name,
                Kicker = (request.Kicker ?? "").Trim(),
                Title = (request.Title ?? "").Trim(),
                Image = (request.Image ?? "").Trim(),
                ImageLarge = "",
                ImageW = 800,
                ImageH = 533,
                ImageAlt = (request.ImageAlt ?? name).Trim(),
                Description = (request.Description ?? "").Trim(),
                BestTime = (request.BestTime ?? "").Trim(),
                Length = (request.Length ?? "").Trim(),
                Highlights = (request.Highlights ?? [])
                    .Where(item => !string.IsNullOrWhiteSpace(item))
                    .Select(item => item.Trim())
                    .ToList(),
                Published = request.Published,
                SortOrder = db.Collections.Any() ? db.Collections.Max(item => item.SortOrder) + 1 : 0,
            };

            if (string.IsNullOrWhiteSpace(collection.Image))
            {
                collection.Image = "/images/pokhara-600.webp";
                collection.ImageLarge = "/images/pokhara-800.webp";
            }
            else
            {
                collection.ImageLarge = collection.Image;
            }

            db.Collections.Add(collection);
            await db.SaveChangesAsync();
            return Results.Created($"/api/collections/{collection.Id}", collection);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapPut("/{id}", async (string id, UpdateCollectionRequest request, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
            {
                return Results.BadRequest(new { error = "Collection name is required." });
            }

            var collection = await db.Collections.FindAsync(id);
            if (collection is null)
            {
                return Results.NotFound();
            }

            collection.Name = request.Name.Trim();
            collection.Kicker = (request.Kicker ?? "").Trim();
            collection.Title = (request.Title ?? "").Trim();
            if (!string.IsNullOrWhiteSpace(request.Image))
            {
                collection.Image = request.Image.Trim();
                collection.ImageLarge = collection.Image;
            }
            collection.ImageAlt = (request.ImageAlt ?? collection.ImageAlt).Trim();
            collection.Description = (request.Description ?? "").Trim();
            collection.BestTime = (request.BestTime ?? "").Trim();
            collection.Length = (request.Length ?? "").Trim();
            collection.Highlights = (request.Highlights ?? [])
                .Where(item => !string.IsNullOrWhiteSpace(item))
                .Select(item => item.Trim())
                .ToList();
            collection.Published = request.Published;

            await db.SaveChangesAsync();
            return Results.Ok(collection);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapDelete("/{id}", async (string id, AppDbContext db) =>
        {
            var collection = await db.Collections.FindAsync(id);
            if (collection is null)
            {
                return Results.NotFound();
            }

            db.Collections.Remove(collection);
            await db.SaveChangesAsync();
            return Results.NoContent();
        })
            .AddEndpointFilter<AdminOnlyFilter>();
    }

    private static string NewCollectionId(string name, AppDbContext db)
    {
        var slug = new string(name.ToLowerInvariant()
            .Select(ch => char.IsLetterOrDigit(ch) ? ch : '-')
            .ToArray());
        slug = string.Join('-', slug.Split('-', StringSplitOptions.RemoveEmptyEntries));
        if (slug.Length > 80)
        {
            slug = slug[..80].TrimEnd('-');
        }

        if (string.IsNullOrEmpty(slug))
        {
            slug = "collection";
        }

        var id = slug;
        for (var number = 2; db.Collections.Any(item => item.Id == id); number++)
        {
            id = $"{slug}-{number}";
        }

        return id;
    }
}