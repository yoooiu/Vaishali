namespace VaishaliHolidays.Api.Features.Collections;

public class Collection
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Kicker { get; set; } = "";
    public string Title { get; set; } = "";
    public string Image { get; set; } = "";
    public string ImageLarge { get; set; } = "";
    public int ImageW { get; set; }
    public int ImageH { get; set; }
    public string ImageAlt { get; set; } = "";
    public string Description { get; set; } = "";
    public string BestTime { get; set; } = "";
    public string Length { get; set; } = "";
    public List<string> Highlights { get; set; } = [];
    public bool Published { get; set; } = true;
    public int SortOrder { get; set; }
}

public record CreateCollectionRequest(
    string Name,
    string? Kicker,
    string? Title,
    string? Image,
    string? ImageAlt,
    string? Description,
    string? BestTime,
    string? Length,
    List<string>? Highlights,
    bool Published);

public record UpdateCollectionRequest(
    string Name,
    string? Kicker,
    string? Title,
    string? Image,
    string? ImageAlt,
    string? Description,
    string? BestTime,
    string? Length,
    List<string>? Highlights,
    bool Published);