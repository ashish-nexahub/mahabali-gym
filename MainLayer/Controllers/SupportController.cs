using Application.Dtos;
using Application.Features.Operations.Command;
using Application.Interfaces;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SupportController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IChatIntentService _chatIntentService;
        private readonly ICloudinaryService _cloudinaryService;

        public SupportController(
            IMediator mediator,
            IChatIntentService chatIntentService,
            ICloudinaryService cloudinaryService)
        {
            _mediator = mediator;
            _chatIntentService = chatIntentService;
            _cloudinaryService = cloudinaryService;
        }

        [Authorize]
        [HttpPost("/api/commands/it-support/tickets")]
        public async Task<IActionResult> RaiseItTicket(
            [FromBody] RaiseItTicketRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, request.RaisedById ?? "ADMIN-01");
            var result = await _mediator.Send(
                new RaiseItSupportTicketCommand(request, actor),
                cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("/api/commands/it-support/tickets/{id}")]
        public async Task<IActionResult> UpdateItTicket(
            string id,
            [FromBody] UpdateItTicketRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(
                new UpdateItSupportTicketCommand(id, request, actor),
                cancellationToken);
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpPost("/api/chat/analyze")]
        public async Task<ActionResult<ChatResponse>> AnalyzeChat([FromBody] ChatRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? request.UserId ?? "GUEST";
            var userName = User.FindFirstValue(ClaimTypes.Name) ?? request.UserName ?? "Guest";
            var role = User.FindFirstValue(ClaimTypes.Role) ?? request.Role ?? "public";

            var analysis = await _chatIntentService.AnalyzeIntentAsync(request.Prompt, userId);
            var response = await _chatIntentService.GenerateResponseByIntentAsync(analysis, userId, userName, role);
            return Ok(response);
        }

        [Authorize]
        [HttpPost("/api/media/upload")]
        public async Task<IActionResult> UploadMedia(
            IFormFile file,
            [FromQuery] string folder = "mahabali-gym",
            CancellationToken cancellationToken = default)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { error = "File is required." });
            }

            if (file.Length > 5 * 1024 * 1024)
            {
                return BadRequest(new { error = "File size should not exceed 5MB." });
            }

            var allowed = new[] { ".jpg", ".jpeg", ".png", ".pdf" };
            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!allowed.Contains(ext))
            {
                return BadRequest(new { error = "File must be JPG, JPEG, PNG, or PDF." });
            }

            await using var stream = file.OpenReadStream();
            var url = await _cloudinaryService.UploadMediaAsync(
                stream,
                file.FileName,
                folder,
                Guid.NewGuid().ToString("N")[..10],
                cancellationToken);

            return Ok(new { url });
        }
    }
}
