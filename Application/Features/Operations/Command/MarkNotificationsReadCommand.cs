using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record MarkNotificationsReadCommand(string? NotificationId) : IRequest<object>;

    public class MarkNotificationsReadCommandHandler : IRequestHandler<MarkNotificationsReadCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public MarkNotificationsReadCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(MarkNotificationsReadCommand request, CancellationToken cancellationToken)
            => _operationsRepository.MarkNotificationsReadAsync(request.NotificationId, cancellationToken);
    }
}
