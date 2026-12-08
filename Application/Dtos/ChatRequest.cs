namespace Application.Dtos
{
    public class ChatRequest
    {
        public string Prompt { get; set; } = string.Empty;
        public string? UserId { get; set; }
        public string? Role { get; set; }
        public string? UserName { get; set; }
    }

    public class PaginationParams
    {
        public string? SearchTerm { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 25;
        public string? OrderBy { get; set; }
    }
}
