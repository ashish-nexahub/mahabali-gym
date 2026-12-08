namespace Application.Dtos
{
    public class MemberRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string Password { get; set; } = string.Empty;
        public string? PlanId { get; set; }
        public string? CoachId { get; set; }
        public string? Goal { get; set; }
        public double? WeightKg { get; set; }
        public double? HeightCm { get; set; }
    }

    public class CompleteOnboardingRequest
    {
        public string EmergencyContactName { get; set; } = string.Empty;
        public string EmergencyContactPhone { get; set; } = string.Empty;
        public string AadhaarNo { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public double WeightKg { get; set; }
        public double HeightCm { get; set; }
        public int RestingBpm { get; set; }
        public string SignedName { get; set; } = string.Empty;
    }

    public class UpdateMemberProfileRequest
    {
        public string? Status { get; set; }
        public string? CoachId { get; set; }
        public List<WorkoutItemDto>? WorkoutPlan { get; set; }
        public DietPlanDto? DietPlan { get; set; }
        public NewPrRequest? NewPr { get; set; }
    }

    public class NewPrRequest
    {
        public string Lift { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
    }

    public class ToggleWorkoutRequest
    {
        public string Day { get; set; } = string.Empty;
    }

    public class WorkoutItemDto
    {
        public string Day { get; set; } = string.Empty;
        public string Focus { get; set; } = string.Empty;
        public string Exercises { get; set; } = string.Empty;
        public bool Completed { get; set; }
    }

    public class DietPlanDto
    {
        public int Calories { get; set; }
        public int ProteinG { get; set; }
        public int CarbsG { get; set; }
        public int FatsG { get; set; }
        public string Notes { get; set; } = string.Empty;
    }

    public class PersonalRecordDto
    {
        public string Lift { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
    }
}
