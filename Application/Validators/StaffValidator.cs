using Application.Features.Staff.Command;
using FluentValidation;

namespace Application.Validators
{
    public class CreateStaffValidator : AbstractValidator<CreateStaffCommand>
    {
        public CreateStaffValidator()
        {
            RuleFor(x => x.Request.Name).NotEmpty().WithMessage("Staff name is required.");
            RuleFor(x => x.Request.Role)
                .Must(r => r == "coach" || r == "housekeeping")
                .WithMessage("Role must be coach or housekeeping.");
        }
    }
}
