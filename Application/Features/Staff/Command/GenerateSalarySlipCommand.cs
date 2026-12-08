using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Staff.Command
{
    public record GenerateSalarySlipCommand(GenerateSalarySlipRequest Request) : IRequest<object>;

    public class GenerateSalarySlipCommandHandler : IRequestHandler<GenerateSalarySlipCommand, object>
    {
        private readonly IStaffRepository _staffRepository;

        public GenerateSalarySlipCommandHandler(IStaffRepository staffRepository)
        {
            _staffRepository = staffRepository
                ?? throw new ArgumentNullException(nameof(staffRepository));
        }

        public async Task<object> Handle(
            GenerateSalarySlipCommand request,
            CancellationToken cancellationToken)
        {
            return await _staffRepository.GenerateSalarySlipAsync(
                request.Request,
                cancellationToken);
        }
    }
}
