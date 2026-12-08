using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record RequestMaterialRequirementCommand(MaterialRequirementRequest Request) : IRequest<object>;

    public class RequestMaterialRequirementCommandHandler
        : IRequestHandler<RequestMaterialRequirementCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public RequestMaterialRequirementCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(RequestMaterialRequirementCommand request, CancellationToken cancellationToken)
            => _operationsRepository.RequestMaterialRequirementAsync(request.Request, cancellationToken);
    }
}
