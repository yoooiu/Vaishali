namespace VaishaliHolidays.Api.Features.Reviews;

public class Review
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Tour { get; set; } = "";
    public int Rating { get; set; } = 5;
    public string Text { get; set; } = "";
    public bool IsApproved { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public record CreateReviewRequest(string Name, string Tour, int Rating, string Text);