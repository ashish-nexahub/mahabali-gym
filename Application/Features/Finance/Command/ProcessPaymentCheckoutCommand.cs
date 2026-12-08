using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Finance.Command
{
    public record ProcessPaymentCheckoutCommand(
        CheckoutPaymentRequest Request,
        string Actor) : IRequest<CheckoutPaymentResponse>;

    public class ProcessPaymentCheckoutCommandHandler
        : IRequestHandler<ProcessPaymentCheckoutCommand, CheckoutPaymentResponse>
    {
        private readonly IFinanceRepository _financeRepository;
        private readonly IJwtTokenService _jwtTokenService;

        public ProcessPaymentCheckoutCommandHandler(
            IFinanceRepository financeRepository,
            IJwtTokenService jwtTokenService)
        {
            _financeRepository = financeRepository
                ?? throw new ArgumentNullException(nameof(financeRepository));
            _jwtTokenService = jwtTokenService
                ?? throw new ArgumentNullException(nameof(jwtTokenService));
        }

        public async Task<CheckoutPaymentResponse> Handle(
            ProcessPaymentCheckoutCommand request,
            CancellationToken cancellationToken)
        {
            var result = await _financeRepository.ProcessPaymentCheckoutAsync(
                request.Request,
                request.Actor,
                cancellationToken);

            if (result.Member != null)
            {
                var session = new AuthSessionResponse
                {
                    UserId = result.Member.Id,
                    Role = "member",
                    Name = result.Member.Name,
                    Email = result.Member.Email,
                    Phone = result.Member.Phone
                };
                var (token, expiresAtUtc) = _jwtTokenService.GenerateToken(session);
                session.Token = token;
                session.ExpiresAtUtc = expiresAtUtc;
                result.Credentials = session;
            }

            return result;
        }
    }
}
