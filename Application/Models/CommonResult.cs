namespace Application.Models
{
    public class CommandResult
    {
        public bool Succeeded { get; set; }
        public List<CommandError> Errors { get; set; } = new();

        public static CommandResult Success() => new() { Succeeded = true };

        public static CommandResult Failure(string code, string description)
        {
            return new()
            {
                Succeeded = false,
                Errors = new List<CommandError> { new(code, description) }
            };
        }
    }

    public record CommandError(string Code, string Description);
}
