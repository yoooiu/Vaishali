namespace VaishaliHolidays.Api.Features.Tours;

public class Tour
{
    public string Id { get; set; } = "";
    public string Title { get; set; } = "";
    public string Location { get; set; } = "";
    public string Category { get; set; } = "";
    public int Days { get; set; }
    public decimal Price { get; set; }
    public decimal Rating { get; set; }
    public int Reviews { get; set; }
    public string Badge { get; set; } = "";
    public int Group { get; set; }
    public List<string> Departures { get; set; } = [];
    public List<int> Seats { get; set; } = [];
    public List<int> Months { get; set; } = [];
    public string Image { get; set; } = "";
    public string ImageLarge { get; set; } = "";
    public int ImageW { get; set; }
    public int ImageH { get; set; }
    public string ImageAlt { get; set; } = "";
    public string Summary { get; set; } = "";
    public string Description { get; set; } = "";
    public List<string> Highlights { get; set; } = [];
    public List<string> Included { get; set; } = [];
    public bool Published { get; set; } = true;
    public int SortOrder { get; set; }
}

public record UpdateTourRequest(
    string Title,
    string Category,
    string Summary,
    List<string>? Highlights,
    List<string>? Departures,
    List<int>? Seats,
    decimal Price,
    int Days,
    int Group,
    bool Published,
    string? Location = null,
    string? Image = null,
    string? Description = null,
    List<string>? Included = null);

public record CreateTourRequest(
    string Title,
    string Category,
    string? Location,
    string? Summary,
    List<string>? Highlights,
    List<string>? Departures,
    List<int>? Seats,
    decimal Price,
    int Days,
    int Group,
    bool Published,
    string? Image = null,
    string? Description = null,
    List<string>? Included = null);
