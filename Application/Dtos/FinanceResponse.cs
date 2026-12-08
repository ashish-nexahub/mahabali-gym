namespace Application.Dtos
{
    public class TransactionResponse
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
        public string CreatedAt { get; set; } = string.Empty;
    }

    public class CheckoutPaymentResponse
    {
        public TransactionResponse Transaction { get; set; } = new();
        public MemberResponse? Member { get; set; }
        public AuthSessionResponse? Credentials { get; set; }
    }

    public class GatewayConfigResponse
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

    public class ExpenseResponse
    {
        public string Id { get; set; } = string.Empty;
        public string ExpenseDate { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Vendor { get; set; } = string.Empty;
        public string InvoiceRef { get; set; } = string.Empty;
        public int BaseAmount { get; set; }
        public int GstInputAmount { get; set; }
        public int Amount { get; set; }
        public string PaymentMode { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public string CreatedAt { get; set; } = string.Empty;
        public string CreatedBy { get; set; } = "SYSTEM";
        public string? ModifiedBy { get; set; }
        public string? ModifiedDate { get; set; }
    }
}
