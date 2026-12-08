namespace Application.Dtos
{
    public class MemberResponse
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PlanId { get; set; } = string.Empty;
        public string PlanName { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";
        public string JoinDate { get; set; } = string.Empty;
        public string ExpiryDate { get; set; } = string.Empty;
        public string CoachId { get; set; } = "UNASSIGNED";
        public string CoachName { get; set; } = string.Empty;
        public bool CheckedIn { get; set; }
        public int StreakDays { get; set; }
        public int TotalCheckins { get; set; }
        public string Goal { get; set; } = string.Empty;
        public double? WeightKg { get; set; }
        public double? HeightCm { get; set; }
        public double? BodyFatPct { get; set; }
        public string QrToken { get; set; } = string.Empty;
        public List<WorkoutItemDto> WorkoutPlan { get; set; } = new();
        public DietPlanDto DietPlan { get; set; } = new();
        public List<PersonalRecordDto> Prs { get; set; } = new();
        public bool OnboardingComplete { get; set; }
        public string EmergencyContactName { get; set; } = string.Empty;
        public string EmergencyContactPhone { get; set; } = string.Empty;
        public string AadhaarNo { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public int? RestingBpm { get; set; }
        public bool HealthDeclarationAccepted { get; set; }
        public bool TermsAccepted { get; set; }
        public string SignedName { get; set; } = string.Empty;
    }

    public class RegisterMemberResponse
    {
        public MemberResponse Member { get; set; } = new();
        public AuthSessionResponse Credentials { get; set; } = new();
    }

    public class AttendanceLogResponse
    {
        public string Id { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string MemberName { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public string Time { get; set; } = string.Empty;
        public string Zone { get; set; } = string.Empty;
    }
}
