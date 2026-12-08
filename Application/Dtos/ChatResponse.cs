using Application.RequestHelper;

namespace Application.Dtos
{
    public class ChatIntentAnalysis
    {
        public string Intent { get; set; } = "GENERAL_QUERY";
        public List<string> Keywords { get; set; } = new();
        public decimal Confidence { get; set; } = 0.70m;
    }

    public class ChatResponse
    {
        public string Id { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string Status { get; set; } = "completed";
        public string ConversationId { get; set; } = string.Empty;
        public string Answer { get; set; } = string.Empty;
        public string Intent { get; set; } = string.Empty;
        public int ConfidenceLevel { get; set; }
    }

    public class PagedResponse<T>
    {
        public MetaData Pagination { get; set; } = new();
        public List<T> Results { get; set; } = new();
    }

    public class JwtSettings
    {
        public string Key { get; set; } = string.Empty;
        public string Issuer { get; set; } = string.Empty;
        public string Audience { get; set; } = string.Empty;
        public int ExpiresInMinutes { get; set; } = 480;
    }

    public class CloudinarySettings
    {
        public string CloudName { get; set; } = string.Empty;
        public string ApiKey { get; set; } = string.Empty;
        public string ApiSecret { get; set; } = string.Empty;
    }

    public class MailSettings
    {
        public string Mail { get; set; } = string.Empty;
        public string DisplayName { get; set; } = "Mahabali Gym";
        public string Password { get; set; } = string.Empty;
        public string Host { get; set; } = "smtp.gmail.com";
        public int Port { get; set; } = 587;
    }
}
