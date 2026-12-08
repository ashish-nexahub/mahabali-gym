using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Staff.Command
{
    public record PunchStaffLocationCommand(
        string StaffId,
        PunchStaffLocationRequest Request) : IRequest<object>;

    public class PunchStaffLocationCommandHandler : IRequestHandler<PunchStaffLocationCommand, object>
    {
        private readonly IStaffRepository _staffRepository;

        public PunchStaffLocationCommandHandler(IStaffRepository staffRepository)
        {
            _staffRepository = staffRepository
                ?? throw new ArgumentNullException(nameof(staffRepository));
        }

        public async Task<object> Handle(
            PunchStaffLocationCommand request,
            CancellationToken cancellationToken)
        {
            return await _staffRepository.PunchStaffLocationAsync(
                request.StaffId,
                request.Request,
                cancellationToken);
        }
    }
}
