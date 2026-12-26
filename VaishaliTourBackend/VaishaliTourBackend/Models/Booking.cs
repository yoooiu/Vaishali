namespace VaishaliTourBackend.Models;

public class Booking
{
    public int Id { get; set; }
    public string TourId { get; set; } = "";
    public int DepartureId { get; set; }
    public string GuestName { get; set; } = "";
    public string GuestEmail { get; set; } = "";
    public int Guests { get; set; }
    public int Total { get; set; }
    public string Status { get; set; } = "pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}