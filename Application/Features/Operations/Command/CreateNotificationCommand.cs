using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record CreateNotificationCommand(CreateNotificationRequest Request) : IRequest<object>;

    public class CreateNotificationCommandHandler : IRequestHandler<CreateNotificationCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public CreateNotificationCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(CreateNotificationCommand request, CancellationToken cancellationToken)
            => _operationsRepository.CreateNotificationAsync(request.Request, cancellationToken);
    }
}
