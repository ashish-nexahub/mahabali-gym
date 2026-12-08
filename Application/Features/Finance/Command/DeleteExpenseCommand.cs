using Application.Interfaces;
using MediatR;

namespace Application.Features.Finance.Command
{
    public record DeleteExpenseCommand(string ExpenseId, string Actor) : IRequest<object>;

    public class DeleteExpenseCommandHandler : IRequestHandler<DeleteExpenseCommand, object>
    {
        private readonly IFinanceRepository _financeRepository;

        public DeleteExpenseCommandHandler(IFinanceRepository financeRepository)
        {
            _financeRepository = financeRepository
                ?? throw new ArgumentNullException(nameof(financeRepository));
        }

        public async Task<object> Handle(
            DeleteExpenseCommand request,
            CancellationToken cancellationToken)
        {
            return await _financeRepository.DeleteExpenseAsync(
                request.ExpenseId,
                request.Actor,
                cancellationToken);
        }
    }
}
