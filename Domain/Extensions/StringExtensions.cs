using System.Security.Cryptography;
using System.Text;

namespace Domain.Extensions
{
    public static class StringExtensions
    {
        public static string ToSha256Hex(this string? input)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(input ?? string.Empty));
            return Convert.ToHexString(bytes).ToLowerInvariant();
        }

        public static string NormalizeActor(this string? actor, string fallback = "SYSTEM")
        {
            if (string.IsNullOrWhiteSpace(actor))
            {
                return fallback;
            }

            var trimmed = actor.Trim();
            return trimmed.Length > 100 ? trimmed[..100] : trimmed;
        }
    }
}
