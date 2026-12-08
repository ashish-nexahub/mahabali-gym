using Application.Dtos;

namespace Application.Interfaces
{
    public interface IAuthRepository
    {
        Task<AuthSessionResponse?> AuthenticateUserAsync(
            string userId,
            string password,
            CancellationToken cancellationToken);

        Task<ForgotPasswordResponse?> ResetUserPasswordAsync(
            string userId,
            string phoneOrEmail,
            string newPassword,
            CancellationToken cancellationToken);

        Task<string> GetUsernameByIdAsync(string userId, CancellationToken cancellationToken);
    }
}
