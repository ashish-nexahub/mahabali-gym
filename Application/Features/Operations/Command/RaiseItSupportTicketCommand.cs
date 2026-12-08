using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record RaiseItSupportTicketCommand(RaiseItTicketRequest Request, string Actor) : IRequest<object>;

    public class RaiseItSupportTicketCommandHandler : IRequestHandler<RaiseItSupportTicketCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public RaiseItSupportTicketCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(RaiseItSupportTicketCommand request, CancellationToken cancellationToken)
            => _operationsRepository.RaiseItSupportTicketAsync(request.Request, request.Actor, cancellationToken);
    }
}
