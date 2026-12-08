namespace Application.Dtos
{
    public class AuthSessionResponse
    {
        public string UserId { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Token { get; set; }
        public DateTime? ExpiresAtUtc { get; set; }
    }

    public class AuthResponse
    {
        public AuthSessionResponse Session { get; set; } = new();
    }

    public class ForgotPasswordResponse
    {
        public string UserId { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
    }
}
