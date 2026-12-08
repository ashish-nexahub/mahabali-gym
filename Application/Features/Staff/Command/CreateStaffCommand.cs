using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Staff.Command
{
    public record CreateStaffCommand(StaffRequest Request) : IRequest<object>;

    public class CreateStaffCommandHandler : IRequestHandler<CreateStaffCommand, object>
    {
        private readonly IStaffRepository _staffRepository;

        public CreateStaffCommandHandler(IStaffRepository staffRepository)
        {
            _staffRepository = staffRepository
                ?? throw new ArgumentNullException(nameof(staffRepository));
        }

        public async Task<object> Handle(
            CreateStaffCommand request,
            CancellationToken cancellationToken)
        {
            return await _staffRepository.CreateStaffAsync(request.Request, cancellationToken);
        }
    }
}
