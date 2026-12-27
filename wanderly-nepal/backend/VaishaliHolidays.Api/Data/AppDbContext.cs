using Microsoft.EntityFrameworkCore;
using VaishaliHolidays.Api.Features.Admin;
using VaishaliHolidays.Api.Features.Bookings;
using VaishaliHolidays.Api.Features.Tours;

namespace VaishaliHolidays.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Tour> Tours => Set<Tour>();
    public DbSet<RevokedToken> RevokedTokens => Set<RevokedToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RevokedToken>(entity =>
        {
            entity.ToTable("RevokedTokens");
            entity.HasKey(token => token.TokenHash);
            entity.Property(token => token.TokenHash).HasMaxLength(64);
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.ToTable("Bookings");
            entity.HasKey(booking => booking.Id);
            entity.Property(booking => booking.Id).HasMaxLength(64);
            entity.Property(booking => booking.Guest).HasMaxLength(200).IsRequired();
            entity.Property(booking => booking.TourId).HasMaxLength(100).IsRequired();
            entity.Property(booking => booking.Departure).HasMaxLength(60);
            entity.Property(booking => booking.Total).HasColumnType("decimal(12,2)");
            entity.Property(booking => booking.Status).HasMaxLength(20).IsRequired();
        });

        modelBuilder.Entity<Tour>(entity =>
        {
            entity.ToTable("Tours");
            entity.HasKey(tour => tour.Id);
            entity.Property(tour => tour.Id).HasMaxLength(100);
            entity.Property(tour => tour.Title).HasMaxLength(200).IsRequired();
            entity.Property(tour => tour.Location).HasMaxLength(200);
            entity.Property(tour => tour.Category).HasMaxLength(100);
            entity.Property(tour => tour.Price).HasColumnType("decimal(12,2)");
            entity.Property(tour => tour.Rating).HasColumnType("decimal(3,1)");
            entity.Property(tour => tour.Badge).HasMaxLength(100);
            entity.Property(tour => tour.Image).HasMaxLength(300);
            entity.Property(tour => tour.ImageLarge).HasMaxLength(300);
            entity.Property(tour => tour.ImageAlt).HasMaxLength(500);
            entity.Property(tour => tour.Summary).HasMaxLength(600);
            entity.Property(tour => tour.Description).HasMaxLength(2000);
        });
    }
}
