namespace VaishaliHolidays.Api.Features.Admin;

public class RevokedToken
{
    public string TokenHash { get; set; } = "";
    public DateTime ExpiresAt { get; set; }
}
