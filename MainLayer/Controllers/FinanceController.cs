using Application.Dtos;
using Application.Features.Finance.Command;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FinanceController : ControllerBase
    {
        private readonly IMediator _mediator;

        public FinanceController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [AllowAnonymous]
        [HttpPost("/api/payments/checkout")]
        [HttpPost("/api/commands/payments/checkout")]
        public async Task<ActionResult<CheckoutPaymentResponse>> CheckoutPayment(
            [FromBody] CheckoutPaymentRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, request.MemberName ?? "POS-COUNTER");
            var result = await _mediator.Send(
                new ProcessPaymentCheckoutCommand(request, actor),
                cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("/api/gateways/{id}")]
        [HttpPatch("/api/commands/gateways/{id}")]
        public async Task<IActionResult> ToggleGateway(
            string id,
            [FromBody] ToggleGatewayRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(new ToggleGatewayCommand(id, request), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPost("/api/commands/expenses")]
        public async Task<IActionResult> AddExpense(
            [FromBody] AddExpenseRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(new AddExpenseCommand(request, actor), cancellationToken);
            return StatusCode(StatusCodes.Status201Created, result);
        }

        [Authorize(Roles = "admin")]
        [HttpDelete("/api/commands/expenses/{id}")]
        public async Task<IActionResult> DeleteExpense(string id, CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(new DeleteExpenseCommand(id, actor), cancellationToken);
            return Ok(result);
        }

        [Authorize(Roles = "admin")]
        [HttpPatch("/api/commands/transactions/{id}")]
        public async Task<IActionResult> UpdateTransactionStatus(
            string id,
            [FromBody] UpdateStatusRequest request,
            CancellationToken cancellationToken)
        {
            var actor = ActorHelper.ResolveActor(HttpContext, "ADMIN-01");
            var result = await _mediator.Send(
                new UpdateTransactionStatusCommand(id, request.Status, actor),
                cancellationToken);
            return Ok(result);
        }
    }
}
