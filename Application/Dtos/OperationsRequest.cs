namespace Application.Dtos
{
    public class CreateHousekeepingTaskRequest
    {
        public string Zone { get; set; } = string.Empty;
        public string Task { get; set; } = string.Empty;
        public string? AssignedTo { get; set; }
        public string? ShiftSlot { get; set; }
        public string? Priority { get; set; }
    }

    public class ReportMaintenanceIssueRequest
    {
        public string? Zone { get; set; }
        public string Equipment { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? Severity { get; set; }
        public string? ReportedBy { get; set; }
        public int? EstimatedCost { get; set; }
    }

    public class MaterialRequirementRequest
    {
        public string ItemName { get; set; } = string.Empty;
        public string? Category { get; set; }
        public string Quantity { get; set; } = string.Empty;
        public string? Urgency { get; set; }
        public string? Notes { get; set; }
        public string? RequestedBy { get; set; }
    }

    public class CreateNotificationRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string? Severity { get; set; }
        public string? Audience { get; set; }
    }

    public class MarkReadRequest
    {
        public string? Id { get; set; }
    }

    public class RaiseItTicketRequest
    {
        public string Title { get; set; } = string.Empty;
        public string? Category { get; set; }
        public string? Priority { get; set; }
        public string Description { get; set; } = string.Empty;
        public string? RaisedById { get; set; }
        public string? RaisedByName { get; set; }
        public string? RaisedByRole { get; set; }
    }

    public class UpdateItTicketRequest
    {
        public string Status { get; set; } = string.Empty;
        public string? ResolutionNote { get; set; }
    }
}
