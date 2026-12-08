using Application.Features.Operations.Command;
using FluentValidation;

namespace Application.Validators
{
    public class RaiseItTicketValidator : AbstractValidator<RaiseItSupportTicketCommand>
    {
        public RaiseItTicketValidator()
        {
            RuleFor(x => x.Request.Title).NotEmpty().WithMessage("Ticket subject is required.");
            RuleFor(x => x.Request.Description).NotEmpty().WithMessage("Issue description is required.");
        }
    }
}
