namespace VaishaliTourBackend.Models;

public class Enquiry
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Destination { get; set; } = "";
    public string Month { get; set; } = "";
    public int Travelers { get; set; }
    public string? Message { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}