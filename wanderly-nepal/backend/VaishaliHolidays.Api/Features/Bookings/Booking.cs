namespace VaishaliHolidays.Api.Features.Bookings;

public class Booking
{
    public string Id { get; set; } = "";
    public string Guest { get; set; } = "";
    public string TourId { get; set; } = "";
    public string Departure { get; set; } = "";
    public int Guests { get; set; }
    public decimal Total { get; set; }
    public string Status { get; set; } = "pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public record CreateBookingRequest(
    string Guest,
    string TourId,
    string Departure,
    int Guests,
    decimal Total);

public record UpdateBookingStatusRequest(string Status);
