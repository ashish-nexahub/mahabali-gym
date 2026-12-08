using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record UpdateMaintenanceStatusCommand(string IssueId, string Status) : IRequest<object>;

    public class UpdateMaintenanceStatusCommandHandler : IRequestHandler<UpdateMaintenanceStatusCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public UpdateMaintenanceStatusCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(UpdateMaintenanceStatusCommand request, CancellationToken cancellationToken)
            => _operationsRepository.UpdateMaintenanceStatusAsync(request.IssueId, request.Status, cancellationToken);
    }
}
