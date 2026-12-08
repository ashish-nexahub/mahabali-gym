using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Auth.Query
{
    public record AuthenticateUserQuery(string UserId, string Password) : IRequest<AuthSessionResponse?>;

    public class AuthenticateUserQueryHandler : IRequestHandler<AuthenticateUserQuery, AuthSessionResponse?>
    {
        private readonly IAuthRepository _authRepository;
        private readonly IJwtTokenService _jwtTokenService;

        public AuthenticateUserQueryHandler(
            IAuthRepository authRepository,
            IJwtTokenService jwtTokenService)
        {
            _authRepository = authRepository
                ?? throw new ArgumentNullException(nameof(authRepository));
            _jwtTokenService = jwtTokenService
                ?? throw new ArgumentNullException(nameof(jwtTokenService));
        }

        public async Task<AuthSessionResponse?> Handle(
            AuthenticateUserQuery request,
            CancellationToken cancellationToken)
        {
            var user = await _authRepository.AuthenticateUserAsync(
                request.UserId,
                request.Password,
                cancellationToken);

            if (user == null)
            {
                return null;
            }

            var (token, expiresAtUtc) = _jwtTokenService.GenerateToken(user);
            user.Token = token;
            user.ExpiresAtUtc = expiresAtUtc;
            return user;
        }
    }
}
