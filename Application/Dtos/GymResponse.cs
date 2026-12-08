namespace Application.Dtos
{
    public class CoordsResponse
    {
        public double Lat { get; set; }
        public double Lng { get; set; }
    }

    public class GymInfoResponse
    {
        public string Name { get; set; } = string.Empty;
        public string Tagline { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Gstin { get; set; } = string.Empty;
        public int MaxCapacity { get; set; }
        public int CurrentOccupancy { get; set; }
        public CoordsResponse Coords { get; set; } = new();
        public int GeofenceRadiusMeters { get; set; } = 10;
    }

    public class PlanResponse
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public int DurationDays { get; set; }
        public int Price { get; set; }
        public string Badge { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<string> Features { get; set; } = new();
        public bool IsRecommended { get; set; }
    }

    public class AuditTrailEntryResponse
    {
        public string EntityType { get; set; } = string.Empty;
        public string RecordId { get; set; } = string.Empty;
        public string RecordLabel { get; set; } = string.Empty;
        public bool IsDeleted { get; set; }
        public string? CreatedAt { get; set; }
        public string CreatedBy { get; set; } = "SYSTEM";
        public string? ModifiedDate { get; set; }
        public string? ModifiedBy { get; set; }
        public string? DeletedDate { get; set; }
        public string? DeletedBy { get; set; }
    }

    public class AuditTrailResponse
    {
        public List<AuditTrailEntryResponse> AuditTrail { get; set; } = new();
    }

    public class AdminLiveMovementResponse
    {
        public string TodayDate { get; set; } = string.Empty;
        public int TodaysRevenue { get; set; }
        public int TotalRevenue { get; set; }
        public List<MemberResponse> MembersInNow { get; set; } = new();
        public List<StaffResponse> StaffOnDuty { get; set; } = new();
        public List<AttendanceLogResponse> TodaysAttendance { get; set; } = new();
        public List<StaffPunchLogResponse> TodaysStaffPunches { get; set; } = new();
    }

    public class GymStateResponse
    {
        public GymInfoResponse? GymInfo { get; set; }
        public List<PlanResponse> Plans { get; set; } = new();
        public List<StaffResponse> Staff { get; set; } = new();
        public List<MemberResponse> Members { get; set; } = new();
        public List<TransactionResponse> Transactions { get; set; } = new();
        public List<SalarySlipResponse> SalarySlips { get; set; } = new();
        public List<HousekeepingTaskResponse> HousekeepingTasks { get; set; } = new();
        public List<MaintenanceIssueResponse> MaintenanceIssues { get; set; } = new();
        public List<NotificationResponse> Notifications { get; set; } = new();
        public List<GatewayConfigResponse> Gateways { get; set; } = new();
        public List<AttendanceLogResponse> AttendanceLogs { get; set; } = new();
        public List<StaffPunchLogResponse> StaffPunchLogs { get; set; } = new();
        public List<MaterialRequirementResponse> MaterialRequirements { get; set; } = new();
        public List<StaffAttendanceCalendarResponse> StaffAttendanceCalendar { get; set; } = new();
        public List<ItSupportTicketResponse> ItSupportTickets { get; set; } = new();
        public List<ExpenseResponse> Expenses { get; set; } = new();
    }
}
