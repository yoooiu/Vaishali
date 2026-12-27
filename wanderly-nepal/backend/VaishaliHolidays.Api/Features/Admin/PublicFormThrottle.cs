namespace VaishaliHolidays.Api.Features.Admin;

// Simple in-memory limiter for the public booking and review forms.
// One IP address can post each form 5 times in 10 minutes.
public sealed class PublicFormThrottle
{
    public const int MaxRequests = 5;
    public static readonly TimeSpan Window = TimeSpan.FromMinutes(10);

    private readonly Dictionary<string, Queue<DateTimeOffset>> _hits = new();
    private readonly object _gate = new();

    public bool TryHit(string key, out int retryAfterSeconds)
    {
        retryAfterSeconds = 0;
        lock (_gate)
        {
            var now = DateTimeOffset.UtcNow;
            var cutoff = now - Window;
            if (!_hits.TryGetValue(key, out var hits))
            {
                hits = new Queue<DateTimeOffset>();
                _hits[key] = hits;
            }

            while (hits.Count > 0 && hits.Peek() <= cutoff)
            {
                hits.Dequeue();
            }

            if (hits.Count >= MaxRequests)
            {
                retryAfterSeconds = Math.Max(1, (int)Math.Ceiling((hits.Peek() + Window - now).TotalSeconds));
                return false;
            }

            hits.Enqueue(now);
            Prune(cutoff);
            return true;
        }
    }

    private void Prune(DateTimeOffset cutoff)
    {
        if (_hits.Count <= 1000)
        {
            return;
        }

        foreach (var key in _hits
            .Where(pair => pair.Value.Count == 0 || pair.Value.Peek() <= cutoff)
            .Select(pair => pair.Key)
            .ToList())
        {
            _hits.Remove(key);
        }
    }
}

// Attach to public form POST endpoints only.
public sealed class PublicFormRateLimitFilter(PublicFormThrottle throttle) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var http = context.HttpContext;
        var ip = http.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var bucket = http.Request.Path.Value?.Trim('/').ToLowerInvariant() ?? "form";
        if (!throttle.TryHit($"{bucket}|{ip}", out var retryAfterSeconds))
        {
            http.Response.Headers.RetryAfter = retryAfterSeconds.ToString();
            return Results.Json(
                new { error = "Too many requests. Please try again later." },
                statusCode: StatusCodes.Status429TooManyRequests);
        }

        return await next(context);
    }
}
