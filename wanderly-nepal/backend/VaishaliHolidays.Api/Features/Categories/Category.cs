namespace VaishaliHolidays.Api.Features.Categories;

public class Category
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public int SortOrder { get; set; }
}

public record CreateCategoryRequest(string Name);
