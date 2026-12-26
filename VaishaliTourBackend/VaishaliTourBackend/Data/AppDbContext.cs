using Microsoft.EntityFrameworkCore;
using System.Reflection.Emit;
using VaishaliTourBackend.Models;

namespace VaishaliTourBackend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Tour> Tours => Set<Tour>();
    public DbSet<Departure> Departures => Set<Departure>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Enquiry> Enquiries => Set<Enquiry>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Tour>().HasKey(t => t.Id);

        modelBuilder.Entity<Departure>()
            .HasOne(d => d.Tour)
            .WithMany(t => t.Departures)
            .HasForeignKey(d => d.TourId);
    }
}