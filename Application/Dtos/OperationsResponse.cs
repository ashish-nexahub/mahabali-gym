namespace Application.Dtos
{
    public class HousekeepingTaskResponse
    {
        public string Id { get; set; } = string.Empty;
        public string Zone { get; set; } = string.Empty;
        public string Task { get; set; } = string.Empty;
        public string AssignedTo { get; set; } = string.Empty;
        public string ShiftSlot { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public bool Completed { get; set; }
        public string LastUpdated { get; set; } = string.Empty;
    }

    public class MaintenanceIssueResponse
    {
        public string Id { get; set; } = string.Empty;
        public string Zone { get; set; } = string.Empty;
        public string Equipment { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Severity { get; set; } = string.Empty;
        public string ReportedBy { get; set; } = string.Empty;
        public string Status { get; set; } = "Open";
        public int EstimatedCost { get; set; }
        public string CreatedAt { get; set; } = string.Empty;
    }

    public class MaterialRequirementResponse
    {
        public string Id { get; set; } = string.Empty;
        public string ItemName { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Quantity { get; set; } = string.Empty;
        public string Urgency { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public string RequestedBy { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending";
        public string CreatedAt { get; set; } = string.Empty;
    }

    public class NotificationResponse
    {
        public string Id { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Severity { get; set; } = "info";
        public string Audience { get; set; } = "all";
        public string? TargetUserId { get; set; }
        public bool Read { get; set; }
        public string CreatedAt { get; set; } = string.Empty;
    }

    public class ItSupportTicketResponse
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
        public string ResolutionNote { get; set; } = string.Empty;
        public string CreatedAt { get; set; } = string.Empty;
    }
}
