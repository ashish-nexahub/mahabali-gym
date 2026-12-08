using Application.Features.Reports.Query;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ReportsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [Authorize(Roles = "admin")]
        [HttpGet("ca-tax.xlsx")]
        public async Task<IActionResult> DownloadCaTaxExcel(
            [FromQuery] string? financialYear,
            [FromQuery] string regime = "proprietorship_new",
            CancellationToken cancellationToken = default)
        {
            var bytes = await _mediator.Send(
                new ExportCaTaxExcelQuery(financialYear, regime),
                cancellationToken);

            return File(
                bytes,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"Mahabali_CA_Tax_Report_{DateTime.UtcNow:yyyyMMdd}.xlsx");
        }

        [Authorize]
        [HttpGet("member-pass/{memberId}.pdf")]
        public async Task<IActionResult> DownloadMemberPassPdf(
            string memberId,
            CancellationToken cancellationToken = default)
        {
            var bytes = await _mediator.Send(new ExportMemberPassPdfQuery(memberId), cancellationToken);
            return File(bytes, "application/pdf", $"Mahabali_Pass_{memberId}.pdf");
        }

        [AllowAnonymous]
        [HttpGet("qr/{memberId}.png")]
        public async Task<IActionResult> GetMemberQrPng(
            string memberId,
            CancellationToken cancellationToken = default)
        {
            var bytes = await _mediator.Send(new GenerateMemberQrQuery(memberId), cancellationToken);
            return File(bytes, "image/png");
        }
    }
}
