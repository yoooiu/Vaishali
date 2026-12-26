namespace VaishaliTourBackend.Models;

public class Departure
{
    public int Id { get; set; }
    public string TourId { get; set; } = "";
    public Tour? Tour { get; set; }
    public DateOnly Date { get; set; }
    public int SeatsTotal { get; set; }
    public int SeatsBooked { get; set; }
}