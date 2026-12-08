using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Auth.Command
{
    public record ResetUserPasswordCommand(
        string UserId,
        string PhoneOrEmail,
        string NewPassword) : IRequest<ForgotPasswordResponse?>;

    public class ResetUserPasswordCommandHandler
        : IRequestHandler<ResetUserPasswordCommand, ForgotPasswordResponse?>
    {
        private readonly IAuthRepository _authRepository;

        public ResetUserPasswordCommandHandler(IAuthRepository authRepository)
        {
            _authRepository = authRepository
                ?? throw new ArgumentNullException(nameof(authRepository));
        }

        public async Task<ForgotPasswordResponse?> Handle(
            ResetUserPasswordCommand request,
            CancellationToken cancellationToken)
        {
            return await _authRepository.ResetUserPasswordAsync(
                request.UserId,
                request.PhoneOrEmail,
                request.NewPassword,
                cancellationToken);
        }
    }
}
