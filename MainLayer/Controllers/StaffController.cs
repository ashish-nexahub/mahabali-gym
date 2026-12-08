using Application.Dtos;
using Application.Features.Staff.Command;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StaffController : ControllerBase
    {
        private readonly IMediator _mediator;

        public StaffController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [Authorize(Roles = "admin")]
        [HttpPost]
        [HttpPost("/api/commands/staff")]
        public async Task<IActionResult> CreateStaff(
            [FromBody] StaffRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new CreateStaffCommand(request), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin,coach,housekeeping")]
        [HttpPost("{id}/punch")]
        [HttpPost("/api/commands/staff/{id}/punch")]
        public async Task<IActionResult> PunchStaffLocation(
            string id,
            [FromBody] PunchStaffLocationRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new PunchStaffLocationCommand(id, request),
                cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("{id}/open-location")]
        [HttpPatch("/api/commands/staff/{id}/open-location")]
        public async Task<IActionResult> SetOpenLocation(
            string id,
            [FromBody] SetOpenLocationRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(
                new SetStaffOpenLocationCommand(id, request.OpenLocationAllowed, actor),
                cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin,coach,housekeeping")]
        [HttpPost("{id}/attendance-request")]
        [HttpPost("/api/commands/staff/{id}/attendance-request")]
        public async Task<IActionResult> SubmitAttendanceRequest(
            string id,
            [FromBody] AttendanceRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new SubmitAttendanceRequestCommand(id, request),
                cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("attendance-requests/{calendarId}")]
        [HttpPatch("/api/commands/staff/attendance-requests/{calendarId}")]
        public async Task<IActionResult> ReviewAttendanceRequest(
            string calendarId,
            [FromBody] ReviewAttendanceRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new ReviewAttendanceRequestCommand(calendarId, request.Decision),
                cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPost("/api/salary-slips")]
        [HttpPost("/api/commands/salary-slips")]
        public async Task<IActionResult> GenerateSalarySlip(
            [FromBody] GenerateSalarySlipRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new GenerateSalarySlipCommand(request), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }
    }
}
