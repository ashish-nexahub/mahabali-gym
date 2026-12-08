using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record CreateHousekeepingTaskCommand(CreateHousekeepingTaskRequest Request) : IRequest<object>;

    public class CreateHousekeepingTaskCommandHandler : IRequestHandler<CreateHousekeepingTaskCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public CreateHousekeepingTaskCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(CreateHousekeepingTaskCommand request, CancellationToken cancellationToken)
            => _operationsRepository.CreateHousekeepingTaskAsync(request.Request, cancellationToken);
    }
}
