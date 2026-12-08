using Application.Interfaces;
using MediatR;

namespace Application.Features.Reports.Query
{
    public record ExportCaTaxExcelQuery(string? FinancialYear, string Regime) : IRequest<byte[]>;

    public class ExportCaTaxExcelQueryHandler : IRequestHandler<ExportCaTaxExcelQuery, byte[]>
    {
        private readonly IReportExportService _reportExportService;

        public ExportCaTaxExcelQueryHandler(IReportExportService reportExportService)
        {
            _reportExportService = reportExportService
                ?? throw new ArgumentNullException(nameof(reportExportService));
        }

        public Task<byte[]> Handle(ExportCaTaxExcelQuery request, CancellationToken cancellationToken)
            => _reportExportService.GenerateCaTaxExcelAsync(
                request.FinancialYear,
                request.Regime,
                cancellationToken);
    }
}
