using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record ReportMaintenanceIssueCommand(ReportMaintenanceIssueRequest Request) : IRequest<object>;

    public class ReportMaintenanceIssueCommandHandler : IRequestHandler<ReportMaintenanceIssueCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public ReportMaintenanceIssueCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(ReportMaintenanceIssueCommand request, CancellationToken cancellationToken)
            => _operationsRepository.ReportMaintenanceIssueAsync(request.Request, cancellationToken);
    }
}
