using Application.Dtos;
using Application.Interfaces;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace Infrastructure.Services
{
    public class JwtTokenService : IJwtTokenService
    {
        private static readonly Lazy<string> EphemeralFallbackKey = new(() =>
            Convert.ToBase64String(RandomNumberGenerator.GetBytes(48)));

        private readonly JwtSettings _jwtSettings;

        public JwtTokenService(IOptions<JwtSettings> jwtOptions)
        {
            _jwtSettings = jwtOptions.Value
                ?? throw new ArgumentNullException(nameof(jwtOptions));
        }

        public static string ResolveSigningKey(string? configuredKey)
        {
            return !string.IsNullOrWhiteSpace(configuredKey)
                ? configuredKey
                : EphemeralFallbackKey.Value;
        }

        public (string Token, DateTime ExpiresAtUtc) GenerateToken(AuthSessionResponse session)
        {
            var resolvedKey = ResolveSigningKey(_jwtSettings.Key);
            var keyBytes = Encoding.UTF8.GetBytes(resolvedKey);
            var securityKey = new SymmetricSecurityKey(keyBytes);
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var expiresAtUtc = DateTime.UtcNow.AddMinutes(
                _jwtSettings.ExpiresInMinutes > 0 ? _jwtSettings.ExpiresInMinutes : 480);

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, session.UserId),
                new(ClaimTypes.Name, session.Name),
                new(ClaimTypes.Role, session.Role),
                new("userId", session.UserId),
                new("role", session.Role)
            };

            if (!string.IsNullOrWhiteSpace(session.Email))
            {
                claims.Add(new Claim(ClaimTypes.Email, session.Email));
            }

            var token = new JwtSecurityToken(
                issuer: _jwtSettings.Issuer,
                audience: _jwtSettings.Audience,
                claims: claims,
                expires: expiresAtUtc,
                signingCredentials: credentials);

            return (new JwtSecurityTokenHandler().WriteToken(token), expiresAtUtc);
        }
    }
}
