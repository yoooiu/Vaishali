using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VaishaliHolidays.Api.Migrations;

/// <inheritdoc />
public partial class _20261224080307_InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Bookings",
            columns: table => new
            {
                Id = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                Guest = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                TourId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Departure = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                Guests = table.Column<int>(type: "int", nullable: false),
                Total = table.Column<decimal>(type: "decimal(12,2)", nullable: false),
                Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Bookings", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Tours",
            columns: table => new
            {
                Id = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                Location = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                Category = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Days = table.Column<int>(type: "int", nullable: false),
                Price = table.Column<decimal>(type: "decimal(12,2)", nullable: false),
                Rating = table.Column<decimal>(type: "decimal(3,1)", nullable: false),
                Reviews = table.Column<int>(type: "int", nullable: false),
                Badge = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Group = table.Column<int>(type: "int", nullable: false),
                Departures = table.Column<string>(type: "nvarchar(max)", nullable: false),
                Seats = table.Column<string>(type: "nvarchar(max)", nullable: false),
                Months = table.Column<string>(type: "nvarchar(max)", nullable: false),
                Image = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                ImageLarge = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                ImageW = table.Column<int>(type: "int", nullable: false),
                ImageH = table.Column<int>(type: "int", nullable: false),
                ImageAlt = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                Summary = table.Column<string>(type: "nvarchar(600)", maxLength: 600, nullable: false),
                Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                Highlights = table.Column<string>(type: "nvarchar(max)", nullable: false),
                Included = table.Column<string>(type: "nvarchar(max)", nullable: false),
                Published = table.Column<bool>(type: "bit", nullable: false),
                SortOrder = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Tours", x => x.Id);
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Bookings");

        migrationBuilder.DropTable(
            name: "Tours");
    }
}
