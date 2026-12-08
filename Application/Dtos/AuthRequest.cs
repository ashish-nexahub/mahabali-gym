namespace Application.Dtos
{
    public class AuthRequest
    {
        public string UserId { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class ForgotPasswordRequest
    {
        public string UserId { get; set; } = string.Empty;
        public string PhoneOrEmail { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
