using Application.Dtos;
using Application.Features.Members.Command;
using Application.Features.Members.Query;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MembersController : ControllerBase
    {
        private readonly IMediator _mediator;

        public MembersController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [Authorize(Roles = "admin,coach")]
        [HttpGet]
        public async Task<ActionResult<PagedResponse<MemberResponse>>> GetMembersPaged(
            [FromQuery] PaginationParams paginationParams,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GetMembersPagedQuery(paginationParams), cancellationToken);
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpPost("register")]
        [HttpPost("/api/commands/members/register")]
        public async Task<ActionResult<RegisterMemberResponse>> RegisterMember(
            [FromBody] MemberRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "SELF-REGISTRATION");
            var result = await _mediator.Send(new RegisterMemberCommand(request, actor), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize]
        [HttpPost("{id}/onboarding")]
        [HttpPost("/api/commands/members/{id}/onboarding")]
        public async Task<IActionResult> CompleteOnboarding(
            string id,
            [FromBody] CompleteOnboardingRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, id);
            var result = await _mediator.Send(
                new CompleteMemberOnboardingCommand(id, request, actor),
                cancellationToken);
            return Ok(result);
        }

        [Authorize]
        [HttpPost("{id}/checkin")]
        [HttpPost("/api/commands/members/{id}/checkin")]
        public async Task<IActionResult> ToggleCheckin(string id, CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new ToggleMemberCheckinCommand(id), cancellationToken);
            return Ok(result);
        }

        [Authorize]
        [HttpPost("{id}/workout-toggle")]
        [HttpPost("/api/commands/members/{id}/workout-toggle")]
        public async Task<IActionResult> ToggleWorkout(
            string id,
            [FromBody] ToggleWorkoutRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new ToggleWorkoutBlockCommand(id, request.Day),
                cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin,coach")]
        [HttpPatch("{id}")]
        [HttpPatch("/api/commands/members/{id}")]
        public async Task<IActionResult> UpdateMemberProfile(
            string id,
            [FromBody] UpdateMemberProfileRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(
                new UpdateMemberProfileCommand(id, request, actor),
                cancellationToken);
            return Ok(result);
        }
    }
}
