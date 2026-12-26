namespace VaishaliTourBackend.Models;

public class Tour
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Location { get; set; } = "";
    public string Category { get; set; } = "";
    public int Days { get; set; }
    public int Price { get; set; }
    public double Rating { get; set; }
    public int Reviews { get; set; }
    public string? Badge { get; set; }
    public string GroupSize { get; set; } = "";
    public string Summary { get; set; } = "";
    public string Description { get; set; } = "";
    public string HighlightsJson { get; set; } = "[]";
    public string IncludedJson { get; set; } = "[]";
    public string Image { get; set; } = "";
    public string ImageAlt { get; set; } = "";
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public List<Departure> Departures { get; set; } = new();
}