using Application.Interfaces;
using MediatR;

namespace Application.Features.Staff.Command
{
    public record ReviewAttendanceRequestCommand(string CalendarId, string Decision) : IRequest<object>;

    public class ReviewAttendanceRequestCommandHandler
        : IRequestHandler<ReviewAttendanceRequestCommand, object>
    {
        private readonly IStaffRepository _staffRepository;

        public ReviewAttendanceRequestCommandHandler(IStaffRepository staffRepository)
        {
            _staffRepository = staffRepository
                ?? throw new ArgumentNullException(nameof(staffRepository));
        }

        public async Task<object> Handle(
            ReviewAttendanceRequestCommand request,
            CancellationToken cancellationToken)
        {
            return await _staffRepository.ReviewAttendanceRequestAsync(
                request.CalendarId,
                request.Decision,
                cancellationToken);
        }
    }
}
