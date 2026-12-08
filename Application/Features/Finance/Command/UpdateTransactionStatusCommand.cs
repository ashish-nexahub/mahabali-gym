using Application.Interfaces;
using MediatR;

namespace Application.Features.Finance.Command
{
    public record UpdateTransactionStatusCommand(
        string TransactionId,
        string Status,
        string Actor) : IRequest<object>;

    public class UpdateTransactionStatusCommandHandler
        : IRequestHandler<UpdateTransactionStatusCommand, object>
    {
        private readonly IFinanceRepository _financeRepository;

        public UpdateTransactionStatusCommandHandler(IFinanceRepository financeRepository)
        {
            _financeRepository = financeRepository
                ?? throw new ArgumentNullException(nameof(financeRepository));
        }

        public async Task<object> Handle(
            UpdateTransactionStatusCommand request,
            CancellationToken cancellationToken)
        {
            return await _financeRepository.UpdateTransactionStatusAsync(
                request.TransactionId,
                request.Status,
                request.Actor,
                cancellationToken);
        }
    }
}
