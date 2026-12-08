using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Command
{
    public record SavePlanCommand(SavePlanRequest Request, string Actor) : IRequest<object>;

    public class SavePlanCommandHandler : IRequestHandler<SavePlanCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public SavePlanCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public async Task<object> Handle(
            SavePlanCommand request,
            CancellationToken cancellationToken)
        {
            return await _operationsRepository.SavePlanAsync(
                request.Request,
                request.Actor,
                cancellationToken);
        }
    }
}
