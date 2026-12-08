using Application.Features.Auth.Command;
using Application.Features.Auth.Query;
using FluentValidation;

namespace Application.Validators
{
    public class AuthLoginValidator : AbstractValidator<AuthenticateUserQuery>
    {
        public AuthLoginValidator()
        {
            RuleFor(x => x.UserId).NotEmpty().WithMessage("User ID or 10-digit phone is required.");
            RuleFor(x => x.Password).NotEmpty().WithMessage("Password is required.");
        }
    }

    public class ResetUserPasswordValidator : AbstractValidator<ResetUserPasswordCommand>
    {
        public ResetUserPasswordValidator()
        {
            RuleFor(x => x.UserId).NotEmpty().WithMessage("User ID is required.");
            RuleFor(x => x.PhoneOrEmail).NotEmpty().WithMessage("Registered phone or email is required.");
            RuleFor(x => x.NewPassword).NotEmpty().MinimumLength(4).WithMessage("New password must be at least 4 characters.");
        }
    }
}
