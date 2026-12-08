using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record ToggleHousekeepingTaskCommand(string TaskId) : IRequest<object>;

    public class ToggleHousekeepingTaskCommandHandler : IRequestHandler<ToggleHousekeepingTaskCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public ToggleHousekeepingTaskCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(ToggleHousekeepingTaskCommand request, CancellationToken cancellationToken)
            => _operationsRepository.ToggleHousekeepingTaskAsync(request.TaskId, cancellationToken);
    }
}
