using Microsoft.EntityFrameworkCore;
using VaishaliHolidays.Api.Data;
using VaishaliHolidays.Api.Features.Admin;

namespace VaishaliHolidays.Api.Features.Bookings;

public static class BookingsEndpoints
{
    private static readonly string[] AllowedStatuses = ["pending", "confirmed", "cancelled"];

    public static void MapBookingsEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/bookings");

        group.MapGet("", async (AppDbContext db) =>
            Results.Ok(await db.Bookings
                .AsNoTracking()
                .OrderByDescending(booking => booking.CreatedAt)
                .ToListAsync()))
            .AddEndpointFilter<AdminOnlyFilter>();

        // Public: a customer creates a booking from the home page.
        group.MapPost("", async (CreateBookingRequest request, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Guest) ||
                string.IsNullOrWhiteSpace(request.TourId) ||
                request.Guests < 1 ||
                request.Total < 0)
            {
                return Results.BadRequest(new { error = "Guest, tour, guests and total are required." });
            }

            var booking = new Booking
            {
                Id = Guid.NewGuid().ToString("N"),
                Guest = request.Guest.Trim(),
                TourId = request.TourId,
                Departure = request.Departure,
                Guests = request.Guests,
                Total = request.Total,
                Status = "pending",
                CreatedAt = DateTime.UtcNow,
            };

            db.Bookings.Add(booking);
            await db.SaveChangesAsync();
            return Results.Created($"/api/bookings/{booking.Id}", booking);
        })
            .AddEndpointFilter<PublicFormRateLimitFilter>();

        group.MapPatch("/{id}/status", async (string id, UpdateBookingStatusRequest request, AppDbContext db) =>
        {
            if (!AllowedStatuses.Contains(request.Status))
            {
                return Results.BadRequest(new { error = "Status must be pending, confirmed or cancelled." });
            }

            var booking = await db.Bookings.FindAsync(id);
            if (booking is null)
            {
                return Results.NotFound();
            }

            booking.Status = request.Status;
            await db.SaveChangesAsync();
            return Results.Ok(booking);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapDelete("/{id}", async (string id, AppDbContext db) =>
        {
            var booking = await db.Bookings.FindAsync(id);
            if (booking is null)
            {
                return Results.NotFound();
            }

            db.Bookings.Remove(booking);
            await db.SaveChangesAsync();
            return Results.NoContent();
        })
            .AddEndpointFilter<AdminOnlyFilter>();
    }
}
