using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Command
{
    public record DeletePlanCommand(string PlanId, string Actor) : IRequest<object>;

    public class DeletePlanCommandHandler : IRequestHandler<DeletePlanCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public DeletePlanCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public async Task<object> Handle(
            DeletePlanCommand request,
            CancellationToken cancellationToken)
        {
            return await _operationsRepository.DeletePlanAsync(
                request.PlanId,
                request.Actor,
                cancellationToken);
        }
    }
}
