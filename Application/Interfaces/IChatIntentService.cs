using Application.Dtos;

namespace Application.Interfaces
{
    /// <summary>
    /// Interface for chat intent analysis and response generation service.
    /// </summary>
    public interface IChatIntentService
    {
        Task<ChatIntentAnalysis> AnalyzeIntentAsync(string prompt, string userId);

        Task<ChatResponse> GenerateResponseByIntentAsync(
            ChatIntentAnalysis analysis,
            string userId,
            string userName,
            string role);
    }
}
