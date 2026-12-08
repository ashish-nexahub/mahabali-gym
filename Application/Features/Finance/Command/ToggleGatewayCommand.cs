using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Finance.Command
{
    public record ToggleGatewayCommand(string GatewayId, ToggleGatewayRequest Request) : IRequest<object>;

    public class ToggleGatewayCommandHandler : IRequestHandler<ToggleGatewayCommand, object>
    {
        private readonly IFinanceRepository _financeRepository;

        public ToggleGatewayCommandHandler(IFinanceRepository financeRepository)
        {
            _financeRepository = financeRepository
                ?? throw new ArgumentNullException(nameof(financeRepository));
        }

        public async Task<object> Handle(
            ToggleGatewayCommand request,
            CancellationToken cancellationToken)
        {
            return await _financeRepository.ToggleGatewayAsync(
                request.GatewayId,
                request.Request,
                cancellationToken);
        }
    }
}
