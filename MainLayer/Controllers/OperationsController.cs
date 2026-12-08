using Application.Dtos;
using Application.Features.Gym.Command;
using Application.Features.Operations.Command;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OperationsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public OperationsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [Authorize(Roles = "admin,housekeeping,coach")]
        [HttpPost("/api/housekeeping/tasks/{id}/toggle")]
        [HttpPost("/api/commands/housekeeping/tasks/{id}/toggle")]
        public async Task<IActionResult> ToggleHousekeepingTask(
            string id,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new ToggleHousekeepingTaskCommand(id), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin,housekeeping")]
        [HttpPost("/api/housekeeping/tasks")]
        [HttpPost("/api/commands/housekeeping/tasks")]
        public async Task<IActionResult> CreateHousekeepingTask(
            [FromBody] CreateHousekeepingTaskRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new CreateHousekeepingTaskCommand(request), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin,housekeeping,coach")]
        [HttpPost("/api/housekeeping/issues")]
        [HttpPost("/api/commands/housekeeping/issues")]
        public async Task<IActionResult> ReportMaintenanceIssue(
            [FromBody] ReportMaintenanceIssueRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new ReportMaintenanceIssueCommand(request), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin,housekeeping")]
        [HttpPatch("/api/housekeeping/issues/{id}")]
        [HttpPatch("/api/commands/housekeeping/issues/{id}")]
        public async Task<IActionResult> UpdateMaintenanceStatus(
            string id,
            [FromBody] UpdateStatusRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new UpdateMaintenanceStatusCommand(id, request.Status),
                cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin,housekeeping")]
        [HttpPost("/api/commands/housekeeping/requirements")]
        public async Task<IActionResult> RequestMaterialRequirement(
            [FromBody] MaterialRequirementRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new RequestMaterialRequirementCommand(request),
                cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("/api/commands/housekeeping/requirements/{id}")]
        public async Task<IActionResult> UpdateMaterialRequirementStatus(
            string id,
            [FromBody] UpdateStatusRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new UpdateMaterialRequirementStatusCommand(id, request.Status),
                cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPost("/api/notifications")]
        [HttpPost("/api/commands/notifications")]
        public async Task<IActionResult> CreateNotification(
            [FromBody] CreateNotificationRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new CreateNotificationCommand(request), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize]
        [HttpPost("/api/notifications/mark-read")]
        [HttpPost("/api/commands/notifications/mark-read")]
        public async Task<IActionResult> MarkNotificationsRead(
            [FromBody] MarkReadRequest? request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new MarkNotificationsReadCommand(request?.Id), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPost("/api/commands/plans/save")]
        public async Task<IActionResult> SavePlan(
            [FromBody] SavePlanRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(new SavePlanCommand(request, actor), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpDelete("/api/commands/plans/{id}")]
        public async Task<IActionResult> DeletePlan(string id, CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(new DeletePlanCommand(id, actor), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("/api/commands/gym/geofence")]
        public async Task<IActionResult> UpdateGeofence(
            [FromBody] UpdateGeofenceRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(new UpdateGeofenceSettingsCommand(request, actor), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPost("/api/commands/audit/restore")]
        public async Task<IActionResult> RestoreSoftDeletedRecord(
            [FromBody] RestoreRecordRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(
                new RestoreSoftDeletedRecordCommand(request.EntityType, request.RecordId, actor),
                cancellationToken);
            return Ok(result);
        }
    }
}
