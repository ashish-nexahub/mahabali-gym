using Application.Dtos;

namespace Application.Interfaces
{
    public interface IJwtTokenService
    {
        (string Token, DateTime ExpiresAtUtc) GenerateToken(AuthSessionResponse session);
    }
}
