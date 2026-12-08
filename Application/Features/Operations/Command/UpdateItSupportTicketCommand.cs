using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Operations.Command
{
    public record UpdateItSupportTicketCommand(
        string TicketId,
        UpdateItTicketRequest Request,
        string Actor) : IRequest<object>;

    public class UpdateItSupportTicketCommandHandler : IRequestHandler<UpdateItSupportTicketCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public UpdateItSupportTicketCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public Task<object> Handle(UpdateItSupportTicketCommand request, CancellationToken cancellationToken)
            => _operationsRepository.UpdateItSupportTicketAsync(request.TicketId, request.Request, request.Actor, cancellationToken);
    }
}
