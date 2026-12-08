namespace Application.Dtos
{
    public class CheckoutPaymentRequest
    {
        public string? MemberId { get; set; }
        public string? MemberName { get; set; }
        public string? MemberPhone { get; set; }
        public string? MemberEmail { get; set; }
        public string? Password { get; set; }
        public string? PlanId { get; set; }
        public string? GatewayId { get; set; }
        public string? MethodDetail { get; set; }
        public int? CustomAmount { get; set; }
        public string? ItemLabel { get; set; }
    }

    public class ToggleGatewayRequest
    {
        public bool? Enabled { get; set; }
        public string? Mode { get; set; }
        public string? Vpa { get; set; }
    }

    public class AddExpenseRequest
    {
        public string? ExpenseDate { get; set; }
        public string? Category { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Vendor { get; set; }
        public string? InvoiceRef { get; set; }
        public int BaseAmount { get; set; }
        public int? GstInputAmount { get; set; }
        public string? PaymentMode { get; set; }
        public string? Notes { get; set; }
    }

    public class UpdateStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
