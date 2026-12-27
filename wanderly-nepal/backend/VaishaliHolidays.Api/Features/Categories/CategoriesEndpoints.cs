using Microsoft.EntityFrameworkCore;
using VaishaliHolidays.Api.Data;
using VaishaliHolidays.Api.Features.Admin;

namespace VaishaliHolidays.Api.Features.Categories;

public static class CategoriesEndpoints
{
    public static void MapCategoriesEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/categories");

        group.MapGet("", async (AppDbContext db) =>
            Results.Ok(await db.Categories
                .AsNoTracking()
                .OrderBy(category => category.SortOrder)
                .ThenBy(category => category.Name)
                .ToListAsync()));

        group.MapPost("", async (CreateCategoryRequest request, AppDbContext db) =>
        {
            var name = (request.Name ?? "").Trim();
            if (name.Length < 2 || name.Length > 100)
            {
                return Results.BadRequest(new { error = "Category name must be 2 to 100 characters." });
            }

            var lower = name.ToLower();
            if (await db.Categories.AnyAsync(category => category.Name.ToLower() == lower))
            {
                return Results.Conflict(new { error = $"Category \"{name}\" already exists." });
            }

            var category = new Category
            {
                Id = NewCategoryId(name, db),
                Name = name,
                SortOrder = await db.Categories.AnyAsync()
                    ? await db.Categories.MaxAsync(item => item.SortOrder) + 1
                    : 0,
            };

            db.Categories.Add(category);
            await db.SaveChangesAsync();
            return Results.Created($"/api/categories/{category.Id}", category);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapDelete("/{id}", async (string id, AppDbContext db) =>
        {
            var category = await db.Categories.FindAsync(id);
            if (category is null)
            {
                return Results.NotFound();
            }

            var lower = category.Name.ToLower();
            var used = await db.Tours.AnyAsync(tour => tour.Category.ToLower() == lower);
            if (used)
            {
                return Results.Conflict(new
                {
                    error = $"Cannot remove \"{category.Name}\": some tours use it. Reassign those tours first.",
                });
            }

            db.Categories.Remove(category);
            await db.SaveChangesAsync();
            return Results.NoContent();
        })
            .AddEndpointFilter<AdminOnlyFilter>();
    }

    private static string NewCategoryId(string name, AppDbContext db)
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
            slug = "category";
        }

        var id = slug;
        for (var number = 2; db.Categories.Any(item => item.Id == id); number++)
        {
            id = $"{slug}-{number}";
        }

        return id;
    }
}
