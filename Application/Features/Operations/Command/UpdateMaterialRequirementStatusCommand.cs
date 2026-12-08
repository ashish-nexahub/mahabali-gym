using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record UpdateMaterialRequirementStatusCommand(string RequirementId, string Status) : IRequest<object>;

    public class UpdateMaterialRequirementStatusCommandHandler
        : IRequestHandler<UpdateMaterialRequirementStatusCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public UpdateMaterialRequirementStatusCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(UpdateMaterialRequirementStatusCommand request, CancellationToken cancellationToken)
            => _operationsRepository.UpdateMaterialRequirementStatusAsync(request.RequirementId, request.Status, cancellationToken);
    }
}
