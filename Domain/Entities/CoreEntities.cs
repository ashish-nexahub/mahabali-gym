using Domain.Common;

namespace Domain.Entities
{
    public class GymInfo : AuditableEntity
    {
        public int Id { get; set; } = 1;
        public string Name { get; set; } = string.Empty;
        public string Tagline { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Gstin { get; set; } = string.Empty;
        public int MaxCapacity { get; set; }
        public int CurrentOccupancy { get; set; }
        public double Lat { get; set; }
        public double Lng { get; set; }
        public int GeofenceRadiusMeters { get; set; } = 10;
    }

    public class Plan : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public int DurationDays { get; set; }
        public int Price { get; set; }
        public string Badge { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string FeaturesJson { get; set; } = "[]";
        public bool IsRecommended { get; set; }
    }

    public class AppUser : AuditableEntity
    {
        public string UserId { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class Staff : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Shift { get; set; } = string.Empty;
        public string Specialty { get; set; } = string.Empty;
        public int ExperienceYears { get; set; }
        public double Rating { get; set; }
        public int BaseSalary { get; set; }
        public int Commission { get; set; }
        public int Deductions { get; set; }
        public bool OnDuty { get; set; }
        public int SessionsCompletedMonth { get; set; }
        public string AvatarInitials { get; set; } = string.Empty;
        public bool OpenLocationAllowed { get; set; }
    }

    public class Member : AuditableEntity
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
        public string WorkoutPlanJson { get; set; } = "[]";
        public string DietPlanJson { get; set; } = "{}";
        public string PrsJson { get; set; } = "[]";
        public bool OnboardingComplete { get; set; }
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? AadhaarNo { get; set; }
        public string? Address { get; set; }
        public int? RestingBpm { get; set; }
        public bool HealthDeclarationAccepted { get; set; }
        public bool TermsAccepted { get; set; }
        public string? SignedName { get; set; }
        public DateTime? SignedAt { get; set; }
    }
}
