using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Command
{
    public record RestoreSoftDeletedRecordCommand(
        string EntityType,
        string RecordId,
        string Actor) : IRequest<object>;

    public class RestoreSoftDeletedRecordCommandHandler
        : IRequestHandler<RestoreSoftDeletedRecordCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public RestoreSoftDeletedRecordCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public async Task<object> Handle(
            RestoreSoftDeletedRecordCommand request,
            CancellationToken cancellationToken)
        {
            return await _operationsRepository.RestoreSoftDeletedRecordAsync(
                request.EntityType,
                request.RecordId,
                request.Actor,
                cancellationToken);
        }
    }
}
