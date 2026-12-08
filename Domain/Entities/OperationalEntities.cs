using Domain.Common;

namespace Domain.Entities
{
    public class GymTransaction : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string ReceiptNo { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string MemberName { get; set; } = string.Empty;
        public string Item { get; set; } = string.Empty;
        public string Gateway { get; set; } = string.Empty;
        public string MethodDetail { get; set; } = string.Empty;
        public int BaseAmount { get; set; }
        public int GstAmount { get; set; }
        public int Amount { get; set; }
        public string Status { get; set; } = "Captured";
    }

    public class SalarySlip : AuditableEntity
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
        public DateTime PaidAt { get; set; } = DateTime.UtcNow;
        public string PaymentMode { get; set; } = string.Empty;
    }

    public class HousekeepingTask : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Zone { get; set; } = string.Empty;
        public string Task { get; set; } = string.Empty;
        public string AssignedTo { get; set; } = string.Empty;
        public string ShiftSlot { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public bool Completed { get; set; }
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }

    public class MaintenanceIssue : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Zone { get; set; } = string.Empty;
        public string Equipment { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Severity { get; set; } = string.Empty;
        public string ReportedBy { get; set; } = string.Empty;
        public string Status { get; set; } = "Open";
        public int EstimatedCost { get; set; }
    }

    public class MaterialRequirement : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string ItemName { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Quantity { get; set; } = string.Empty;
        public string Urgency { get; set; } = string.Empty;
        public string? Notes { get; set; }
        public string RequestedBy { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending";
    }

    public class NotificationItem : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Severity { get; set; } = "info";
        public string Audience { get; set; } = "all";
        public string? TargetUserId { get; set; }
        public bool IsRead { get; set; }
    }

    public class GatewayConfig : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Subtitle { get; set; } = string.Empty;
        public bool Enabled { get; set; }
        public string Mode { get; set; } = "LIVE";
        public double FeePercent { get; set; }
        public string MerchantId { get; set; } = string.Empty;
        public string Vpa { get; set; } = string.Empty;
        public string SettlementCycle { get; set; } = string.Empty;
    }

    public class AttendanceLog : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string MemberId { get; set; } = string.Empty;
        public string MemberName { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public string LogDate { get; set; } = string.Empty;
        public string LogTime { get; set; } = string.Empty;
        public string Zone { get; set; } = string.Empty;
    }

    public class StaffPunchLog : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string StaffId { get; set; } = string.Empty;
        public string StaffName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string PunchDate { get; set; } = string.Empty;
        public string PunchTime { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string LocationLabel { get; set; } = string.Empty;
    }

    public class StaffAttendanceCalendarEntry : AuditableEntity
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
        public string? RequestType { get; set; }
        public string? RequestStatus { get; set; }
        public string? Reason { get; set; }
    }

    public class ItSupportTicket : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string RaisedById { get; set; } = string.Empty;
        public string RaisedByName { get; set; } = string.Empty;
        public string RaisedByRole { get; set; } = string.Empty;
        public string AssignedVendor { get; set; } = "NexaHub IT Support";
        public string Status { get; set; } = "Open";
        public string? ResolutionNote { get; set; }
    }

    public class Expense : AuditableEntity
    {
        public string Id { get; set; } = string.Empty;
        public string ExpenseDate { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string? Vendor { get; set; }
        public string? InvoiceRef { get; set; }
        public int BaseAmount { get; set; }
        public int GstInputAmount { get; set; }
        public int Amount { get; set; }
        public string PaymentMode { get; set; } = string.Empty;
        public string? Notes { get; set; }
    }
}
