using Application.Features.Members.Command;
using FluentValidation;

namespace Application.Validators
{
    public class RegisterMemberValidator : AbstractValidator<RegisterMemberCommand>
    {
        public RegisterMemberValidator()
        {
            RuleFor(x => x.Request.Name).NotEmpty().WithMessage("Member name is required.");
            RuleFor(x => x.Request.Phone).NotEmpty().WithMessage("Mobile number is required.");
            RuleFor(x => x.Request.Password).NotEmpty().MinimumLength(4).WithMessage("Password must be at least 4 characters.");
        }
    }

    public class CompleteOnboardingValidator : AbstractValidator<CompleteMemberOnboardingCommand>
    {
        public CompleteOnboardingValidator()
        {
            RuleFor(x => x.MemberId).NotEmpty().WithMessage("Member ID is required.");
            RuleFor(x => x.Request.EmergencyContactName).NotEmpty().WithMessage("Emergency contact name is required.");
            RuleFor(x => x.Request.EmergencyContactPhone).NotEmpty().WithMessage("Emergency contact phone is required.");
            RuleFor(x => x.Request.AadhaarNo).NotEmpty().WithMessage("Aadhaar number is required.");
            RuleFor(x => x.Request.SignedName).NotEmpty().WithMessage("Digital signature name is required.");
        }
    }
}
