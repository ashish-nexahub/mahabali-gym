using Application.Dtos;
using Application.Interfaces;
using Microsoft.Extensions.Logging;

namespace Application.Services
{
    /// <summary>
    /// Service for analyzing chat prompts and determining gym/operations intent.
    /// </summary>
    public class ChatIntentService : IChatIntentService
    {
        private readonly IGymReadRepository _gymReadRepository;
        private readonly ILogger<ChatIntentService> _logger;

        public ChatIntentService(
            IGymReadRepository gymReadRepository,
            ILogger<ChatIntentService> logger)
        {
            _gymReadRepository = gymReadRepository
                ?? throw new ArgumentNullException(nameof(gymReadRepository));
            _logger = logger
                ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<ChatIntentAnalysis> AnalyzeIntentAsync(string prompt, string userId)
        {
            return await Task.Run(() =>
            {
                var lowerPrompt = (prompt ?? string.Empty).ToLowerInvariant();
                var analysis = new ChatIntentAnalysis();

                if (lowerPrompt.Contains("plan") || lowerPrompt.Contains("price") || lowerPrompt.Contains("membership") || lowerPrompt.Contains("fee"))
                {
                    analysis.Intent = "PLAN_INFO";
                    analysis.Keywords = new() { "plan", "pricing", "membership" };
                    analysis.Confidence = 0.94m;
                }
                else if (lowerPrompt.Contains("ticket") || lowerPrompt.Contains("nexahub") || lowerPrompt.Contains("bug") || lowerPrompt.Contains("it support"))
                {
                    analysis.Intent = "IT_SUPPORT";
                    analysis.Keywords = new() { "ticket", "nexahub", "support" };
                    analysis.Confidence = 0.93m;
                }
                else if (lowerPrompt.Contains("leave") || lowerPrompt.Contains("attendance") || lowerPrompt.Contains("punch") || lowerPrompt.Contains("geofence"))
                {
                    analysis.Intent = "ATTENDANCE_INFO";
                    analysis.Keywords = new() { "attendance", "leave", "geofence" };
                    analysis.Confidence = 0.91m;
                }
                else if (lowerPrompt.Contains("expense") || lowerPrompt.Contains("tax") || lowerPrompt.Contains("revenue") || lowerPrompt.Contains("gst"))
                {
                    analysis.Intent = "FINANCE_SUMMARY";
                    analysis.Keywords = new() { "revenue", "expense", "tax" };
                    analysis.Confidence = 0.90m;
                }
                else if (lowerPrompt.Contains("timing") || lowerPrompt.Contains("hours") || lowerPrompt.Contains("address") || lowerPrompt.Contains("location"))
                {
                    analysis.Intent = "GYM_TIMINGS";
                    analysis.Keywords = new() { "timings", "address" };
                    analysis.Confidence = 0.92m;
                }
                else if (lowerPrompt.Contains("help") || lowerPrompt.Contains("support"))
                {
                    analysis.Intent = "GENERAL_HELP";
                    analysis.Keywords = new() { "help", "support" };
                    analysis.Confidence = 0.85m;
                }
                else
                {
                    analysis.Intent = "GENERAL_QUERY";
                    analysis.Keywords = new();
                    analysis.Confidence = 0.72m;
                }

                _logger.LogInformation(
                    "Intent analyzed for user {UserId}: Intent={Intent}, Confidence={Confidence}",
                    userId,
                    analysis.Intent,
                    analysis.Confidence);

                return analysis;
            });
        }

        public async Task<ChatResponse> GenerateResponseByIntentAsync(
            ChatIntentAnalysis analysis,
            string userId,
            string userName,
            string role)
        {
            var response = new ChatResponse
            {
                Id = Guid.NewGuid().ToString(),
                Timestamp = DateTime.UtcNow,
                UserId = userName,
                Status = "completed",
                ConversationId = Guid.NewGuid().ToString(),
                Intent = analysis.Intent,
                ConfidenceLevel = (int)(analysis.Confidence * 100)
            };

            var state = await _gymReadRepository.GetFullGymStateAsync(CancellationToken.None);

            switch (analysis.Intent)
            {
                case "PLAN_INFO":
                    var planLines = state.Plans.Select(p => $"• {p.Name}: ₹{p.Price:N0} ({p.DurationDays} days)");
                    response.Answer = $"Active Mahabali Gym Plans ({state.Plans.Count}/4):\n{string.Join("\n", planLines)}";
                    break;

                case "FINANCE_SUMMARY":
                    var totalRev = state.Transactions.Where(t => t.Status == "Captured").Sum(t => t.Amount);
                    var totalExp = state.Expenses.Sum(e => e.Amount);
                    response.Answer = $"Live Finance Snapshot: Captured Revenue ₹{totalRev:N0} | Recorded Expenses ₹{totalExp:N0} | Net Surplus ₹{(totalRev - totalExp):N0}.";
                    break;

                case "IT_SUPPORT":
                    var openTickets = state.ItSupportTickets.Count(t => t.Status != "Resolved");
                    response.Answer = $"NexaHub IT Support currently has {openTickets} open/in-review ticket(s). You can raise a new NXH-XXXX ticket directly from your portal.";
                    break;

                case "ATTENDANCE_INFO":
                    var radius = state.GymInfo?.GeofenceRadiusMeters ?? 10;
                    response.Answer = $"Staff GPS geofence is currently configured at {radius}m around Mahabali Arena. Staff can punch in/out or submit Leave/Regularize requests in the Staff Calendar.";
                    break;

                case "GYM_TIMINGS":
                    response.Answer = $"{state.GymInfo?.Name ?? "Mahabali Gym"} — {state.GymInfo?.Address}. Open 05:30 AM – 10:30 PM daily. Call {state.GymInfo?.Phone}.";
                    break;

                default:
                    response.Answer = $"Namaste {userName}! I can assist with membership plans, gym timings, GPS geofencing, CA tax reports, or NexaHub IT Support tickets.";
                    break;
            }

            return response;
        }
    }
}
