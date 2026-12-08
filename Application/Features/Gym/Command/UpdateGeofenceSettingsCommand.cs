using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Command
{
    public record UpdateGeofenceSettingsCommand(UpdateGeofenceRequest Request, string Actor) : IRequest<object>;

    public class UpdateGeofenceSettingsCommandHandler : IRequestHandler<UpdateGeofenceSettingsCommand, object>
    {
        private readonly IOperationsRepository _operationsRepository;

        public UpdateGeofenceSettingsCommandHandler(IOperationsRepository operationsRepository)
        {
            _operationsRepository = operationsRepository
                ?? throw new ArgumentNullException(nameof(operationsRepository));
        }

        public async Task<object> Handle(
            UpdateGeofenceSettingsCommand request,
            CancellationToken cancellationToken)
        {
            return await _operationsRepository.UpdateGeofenceSettingsAsync(
                request.Request,
                request.Actor,
                cancellationToken);
        }
    }
}
