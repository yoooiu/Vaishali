using VaishaliHolidays.Api.Features.Bookings;

namespace VaishaliHolidays.Api.Data;

public static class BookingSeed
{
    public static void Seed(AppDbContext db)
    {
        if (db.Bookings.Any())
        {
            return;
        }

        var now = DateTime.UtcNow;

        var bookings = new[]
        {
            new Booking { Id = "b1", Guest = "Anisha Shrestha", TourId = "chitwan-jungle", Departure = "Jan 22, 2027", Guests = 4, Total = 58000, Status = "pending" },
            new Booking { Id = "b2", Guest = "Priya Karki", TourId = "ilam-tea-hills", Departure = "Mar 26, 2027", Guests = 2, Total = 34800, Status = "pending" },
            new Booking { Id = "b3", Guest = "Sita Gurung", TourId = "pokhara-lakeside", Departure = "Jan 9, 2027", Guests = 2, Total = 37000, Status = "confirmed" },
            new Booking { Id = "b4", Guest = "Daniel Weber", TourId = "poonhill-trek", Departure = "Mar 7, 2027", Guests = 1, Total = 24500, Status = "confirmed" },
            new Booking { Id = "b5", Guest = "Ramesh Thapa", TourId = "kathmandu-heritage", Departure = "Jan 16, 2027", Guests = 2, Total = 25800, Status = "confirmed" },
            new Booking { Id = "b6", Guest = "Maya Tamang", TourId = "lumbini-palpa", Departure = "Feb 12, 2027", Guests = 3, Total = 50400, Status = "confirmed" },
            new Booking { Id = "b7", Guest = "Bikash Adhikari", TourId = "everest-base-camp", Departure = "Mar 14, 2027", Guests = 1, Total = 58000, Status = "confirmed" },
            new Booking { Id = "b8", Guest = "Hannah Lee", TourId = "bandipur-nagarkot", Departure = "Feb 5, 2027", Guests = 2, Total = 32400, Status = "cancelled" },
            new Booking { Id = "b9", Guest = "Pemba Sherpa", TourId = "everest-base-camp", Departure = "Apr 4, 2027", Guests = 2, Total = 116000, Status = "confirmed" },
            new Booking { Id = "b10", Guest = "Lukas Meyer", TourId = "poonhill-trek", Departure = "Mar 21, 2027", Guests = 2, Total = 49000, Status = "pending" },
            new Booking { Id = "b11", Guest = "Sunita Rai", TourId = "ilam-tea-hills", Departure = "Apr 16, 2027", Guests = 1, Total = 17400, Status = "confirmed" },
            new Booking { Id = "b12", Guest = "Arjun Basnet", TourId = "pokhara-lakeside", Departure = "Feb 6, 2027", Guests = 4, Total = 74000, Status = "cancelled" },
        };

        for (var i = 0; i < bookings.Length; i++)
        {
            bookings[i].CreatedAt = now.AddMinutes(-i);
        }

        db.Bookings.AddRange(bookings);
        db.SaveChanges();
    }
}
