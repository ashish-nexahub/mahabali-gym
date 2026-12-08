using Application.Dtos;
using Application.Features.Gym.Query;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MainLayer.Controllers
{
    [Route("api/queries")]
    [ApiController]
    public class QueriesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public QueriesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [AllowAnonymous]
        [HttpGet("gym-state")]
        [HttpGet("/api/state")]
        public async Task<ActionResult<GymStateResponse>> GetFullGymState(CancellationToken cancellationToken)
        {
            var state = await _mediator.Send(new GetFullGymStateQuery(), cancellationToken);
            return Ok(state);
        }

        [Authorize(Roles = "admin")]
        [HttpGet("admin-movement")]
        public async Task<ActionResult<AdminLiveMovementResponse>> GetAdminLiveMovement(
            CancellationToken cancellationToken)
        {
            var movement = await _mediator.Send(new GetAdminLiveMovementQuery(), cancellationToken);
            return Ok(movement);
        }

        [Authorize(Roles = "admin")]
        [HttpGet("audit-trail")]
        public async Task<ActionResult<AuditTrailResponse>> GetAuditTrail(
            CancellationToken cancellationToken)
        {
            var audit = await _mediator.Send(new GetAuditTrailQuery(), cancellationToken);
            return Ok(audit);
        }
    }
}
