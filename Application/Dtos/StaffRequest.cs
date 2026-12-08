namespace Application.Dtos
{
    public class StaffRequest
    {
        public string Role { get; set; } = "coach";
        public string Name { get; set; } = string.Empty;
        public string? Title { get; set; }
        public string? Phone { get; set; }
        public string? Shift { get; set; }
        public string? Specialty { get; set; }
        public int? BaseSalary { get; set; }
        public string? Password { get; set; }
    }

    public class PunchStaffLocationRequest
    {
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? LocationLabel { get; set; }
    }

    public class SetOpenLocationRequest
    {
        public bool OpenLocationAllowed { get; set; }
    }

    public class AttendanceRequest
    {
        public string WorkDate { get; set; } = string.Empty;
        public string RequestType { get; set; } = string.Empty;
        public string? Reason { get; set; }
    }

    public class ReviewAttendanceRequest
    {
        public string Decision { get; set; } = string.Empty;
    }

    public class GenerateSalarySlipRequest
    {
        public string StaffId { get; set; } = string.Empty;
        public string? Month { get; set; }
        public int? BonusOrCommission { get; set; }
        public int? Deductions { get; set; }
        public string? PaymentMode { get; set; }
    }
}
