using Application.Interfaces;
using MediatR;

namespace Application.Features.Staff.Command
{
    public record SetStaffOpenLocationCommand(
        string StaffId,
        bool OpenLocationAllowed,
        string Actor) : IRequest<object>;

    public class SetStaffOpenLocationCommandHandler : IRequestHandler<SetStaffOpenLocationCommand, object>
    {
        private readonly IStaffRepository _staffRepository;

        public SetStaffOpenLocationCommandHandler(IStaffRepository staffRepository)
        {
            _staffRepository = staffRepository
                ?? throw new ArgumentNullException(nameof(staffRepository));
        }

        public async Task<object> Handle(
            SetStaffOpenLocationCommand request,
            CancellationToken cancellationToken)
        {
            return await _staffRepository.SetStaffOpenLocationAsync(
                request.StaffId,
                request.OpenLocationAllowed,
                request.Actor,
                cancellationToken);
        }
    }
}
