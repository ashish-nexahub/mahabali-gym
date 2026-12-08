using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Finance.Command
{
    public record AddExpenseCommand(AddExpenseRequest Request, string Actor) : IRequest<object>;

    public class AddExpenseCommandHandler : IRequestHandler<AddExpenseCommand, object>
    {
        private readonly IFinanceRepository _financeRepository;

        public AddExpenseCommandHandler(IFinanceRepository financeRepository)
        {
            _financeRepository = financeRepository
                ?? throw new ArgumentNullException(nameof(financeRepository));
        }

        public async Task<object> Handle(
            AddExpenseCommand request,
            CancellationToken cancellationToken)
        {
            return await _financeRepository.AddExpenseAsync(
                request.Request,
                request.Actor,
                cancellationToken);
        }
    }
}
