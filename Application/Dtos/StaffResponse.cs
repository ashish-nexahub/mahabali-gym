namespace Application.Dtos
{
    public class StaffResponse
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

    public class StaffPunchLogResponse
    {
        public string Id { get; set; } = string.Empty;
        public string StaffId { get; set; } = string.Empty;
        public string StaffName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public string Time { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string LocationLabel { get; set; } = string.Empty;
    }

    public class StaffAttendanceCalendarResponse
    {
        public string Id { get; set; } = string.Empty;
        public string StaffId { get; set; } = string.Empty;
        public string StaffName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string WorkDate { get; set; } = string.Empty;
        public string DayStatus { get; set; } = string.Empty;
        public string? PunchInTime { get; set; }
        public string? PunchOutTime { get; set; }
        public double HoursWorked { get; set; }
        public string RequestType { get; set; } = "None";
        public string RequestStatus { get; set; } = "None";
        public string Reason { get; set; } = string.Empty;
    }

    public class SalarySlipResponse
    {
        public string Id { get; set; } = string.Empty;
        public string StaffId { get; set; } = string.Empty;
        public string StaffName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Month { get; set; } = string.Empty;
        public int BasePay { get; set; }
        public int BonusOrCommission { get; set; }
        public int Deductions { get; set; }
        public int NetPay { get; set; }
        public string Status { get; set; } = "Paid";
        public string PaidAt { get; set; } = string.Empty;
        public string PaymentMode { get; set; } = string.Empty;
    }
}
