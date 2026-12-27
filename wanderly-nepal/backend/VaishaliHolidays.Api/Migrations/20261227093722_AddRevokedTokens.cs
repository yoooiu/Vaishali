using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VaishaliHolidays.Api.Migrations;

/// <inheritdoc />
public partial class _20261227093722_AddRevokedTokens : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "RevokedTokens",
            columns: table => new
            {
                TokenHash = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_RevokedTokens", x => x.TokenHash);
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "RevokedTokens");
    }
}
