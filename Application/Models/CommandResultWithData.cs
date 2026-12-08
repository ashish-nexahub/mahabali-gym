namespace Application.Models
{
    public class CommandResultWithData<T> : CommandResult
    {
        public T? Data { get; set; }

        public static CommandResultWithData<T> Success(T data)
        {
            return new CommandResultWithData<T>
            {
                Succeeded = true,
                Data = data
            };
        }

        public static new CommandResultWithData<T> Failure(string code, string description)
        {
            return new CommandResultWithData<T>
            {
                Succeeded = false,
                Errors = new List<CommandError> { new(code, description) }
            };
        }
    }
}
