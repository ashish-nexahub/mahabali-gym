using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Staff.Command
{
    public record SubmitAttendanceRequestCommand(
        string StaffId,
        AttendanceRequest Request) : IRequest<object>;

    public class SubmitAttendanceRequestCommandHandler
        : IRequestHandler<SubmitAttendanceRequestCommand, object>
    {
        private readonly IStaffRepository _staffRepository;

        public SubmitAttendanceRequestCommandHandler(IStaffRepository staffRepository)
        {
            _staffRepository = staffRepository
                ?? throw new ArgumentNullException(nameof(staffRepository));
        }

        public async Task<object> Handle(
            SubmitAttendanceRequestCommand request,
            CancellationToken cancellationToken)
        {
            return await _staffRepository.SubmitAttendanceRequestAsync(
                request.StaffId,
                request.Request,
                cancellationToken);
        }
    }
}
