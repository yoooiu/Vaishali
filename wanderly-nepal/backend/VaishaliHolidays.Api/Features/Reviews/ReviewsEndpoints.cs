using Microsoft.EntityFrameworkCore;
using VaishaliHolidays.Api.Data;
using VaishaliHolidays.Api.Features.Admin;

namespace VaishaliHolidays.Api.Features.Reviews;

public static class ReviewsEndpoints
{
    public static void MapReviewsEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/reviews");

        // Public: only approved reviews show on the home page.
        // Admin (with valid token): all reviews, including pending and hidden.
        group.MapGet("", async (HttpContext http, AppDbContext db, AdminTokenService tokens) =>
        {
            var token = AdminAuth.GetToken(http);
            var isAdmin = tokens.IsValid(token) && !await TokenRevocation.IsRevokedAsync(token, db);
            var query = db.Reviews.AsNoTracking();
            if (!isAdmin)
            {
                query = query.Where(review => review.IsApproved);
            }
            return Results.Ok(await query
                .OrderByDescending(review => review.CreatedAt)
                .ToListAsync());
        });

        // Public: a visitor writes a review from the home page. It starts pending.
        group.MapPost("", async (CreateReviewRequest request, AppDbContext db) =>
        {
            var name = (request.Name ?? "").Trim();
            var tour = (request.Tour ?? "").Trim();
            var text = (request.Text ?? "").Trim();

            if (name.Length < 2 || name.Length > 60)
            {
                return Results.BadRequest(new { error = "Name must be 2 to 60 characters." });
            }

            if (text.Length < 10 || text.Length > 500)
            {
                return Results.BadRequest(new { error = "Review must be 10 to 500 characters." });
            }

            if (request.Rating < 1 || request.Rating > 5)
            {
                return Results.BadRequest(new { error = "Rating must be 1 to 5." });
            }

            var review = new Review
            {
                Id = Guid.NewGuid().ToString("N"),
                Name = name,
                Tour = tour.Length > 200 ? tour[..200] : tour,
                Rating = request.Rating,
                Text = text,
                IsApproved = false,
                CreatedAt = DateTime.UtcNow,
            };

            db.Reviews.Add(review);
            await db.SaveChangesAsync();
            return Results.Created($"/api/reviews/{review.Id}", review);
        })
            .AddEndpointFilter<PublicFormRateLimitFilter>();

        // Admin: approve a review so it shows on the home page.
        group.MapPost("/{id}/approve", async (string id, AppDbContext db) =>
        {
            var review = await db.Reviews.FindAsync(id);
            if (review is null)
            {
                return Results.NotFound();
            }

            review.IsApproved = true;
            await db.SaveChangesAsync();
            return Results.Ok(review);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        // Admin: hide a review so it no longer shows on the home page.
        group.MapPost("/{id}/hide", async (string id, AppDbContext db) =>
        {
            var review = await db.Reviews.FindAsync(id);
            if (review is null)
            {
                return Results.NotFound();
            }

            review.IsApproved = false;
            await db.SaveChangesAsync();
            return Results.Ok(review);
        })
            .AddEndpointFilter<AdminOnlyFilter>();

        group.MapDelete("/{id}", async (string id, AppDbContext db) =>
        {
            var review = await db.Reviews.FindAsync(id);
            if (review is null)
            {
                return Results.NotFound();
            }

            db.Reviews.Remove(review);
            await db.SaveChangesAsync();
            return Results.NoContent();
        })
            .AddEndpointFilter<AdminOnlyFilter>();
    }
}