using Application.Features.Gym.Command;
using FluentValidation;

namespace Application.Validators
{
    public class UpdateGeofenceValidator : AbstractValidator<UpdateGeofenceSettingsCommand>
    {
        public UpdateGeofenceValidator()
        {
            RuleFor(x => x.Request.GeofenceRadiusMeters)
                .Must(r => r == 5 || r == 10 || r == 15 || r == 20)
                .WithMessage("Geofence radius must be 5, 10, 15, or 20 meters.");
        }
    }

    public class SavePlanValidator : AbstractValidator<SavePlanCommand>
    {
        public SavePlanValidator()
        {
            RuleFor(x => x.Request.Name).NotEmpty().WithMessage("Plan name is required.");
            RuleFor(x => x.Request.DurationDays).GreaterThan(0).WithMessage("Duration days must be positive.");
            RuleFor(x => x.Request.Price).GreaterThan(0).WithMessage("Price must be positive.");
        }
    }
}
