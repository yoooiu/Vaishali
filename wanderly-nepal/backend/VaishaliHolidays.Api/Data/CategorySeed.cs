using VaishaliHolidays.Api.Features.Categories;

namespace VaishaliHolidays.Api.Data;

public static class CategorySeed
{
    private static readonly string[] Defaults =
    [
        "Mountain escapes",
        "Culture & heritage",
        "Wild adventures",
        "Slow escapes",
    ];

    public static void Seed(AppDbContext db)
    {
        if (db.Categories.Any())
        {
            return;
        }

        var order = 0;
        foreach (var name in Defaults)
        {
            db.Categories.Add(new Category
            {
                Id = name.ToLowerInvariant().Replace(" & ", "-").Replace(' ', '-'),
                Name = name,
                SortOrder = order++,
            });
        }

        db.SaveChanges();
    }
}
