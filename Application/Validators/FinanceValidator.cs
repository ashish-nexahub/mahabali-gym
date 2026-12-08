using Application.Features.Finance.Command;
using FluentValidation;

namespace Application.Validators
{
    public class AddExpenseValidator : AbstractValidator<AddExpenseCommand>
    {
        public AddExpenseValidator()
        {
            RuleFor(x => x.Request.Title).NotEmpty().WithMessage("Expense title is required.");
            RuleFor(x => x.Request.BaseAmount).GreaterThan(0).WithMessage("Expense base amount must be positive.");
        }
    }
}
