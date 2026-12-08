using System.Security.Claims;

namespace MainLayer.Controllers
{
    internal static class ActorHelper
    {
        public static string ResolveActor(HttpContext httpContext, string fallback = "SYSTEM")
        {
            var userId = httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userName = httpContext.User.FindFirstValue(ClaimTypes.Name);

            if (!string.IsNullOrWhiteSpace(userId))
            {
                var combined = string.IsNullOrWhiteSpace(userName)
                    ? userId
                    : $"{userId} ({userName})";
                return combined.Length > 100 ? combined[..100] : combined;
            }

            if (httpContext.Request.Headers.TryGetValue("X-Actor", out var headerActor) &&
                !string.IsNullOrWhiteSpace(headerActor))
            {
                var value = headerActor.ToString().Trim();
                return value.Length > 100 ? value[..100] : value;
            }

            return fallback;
        }
    }
}
