using Application.Interfaces;
using MediatR;

namespace Application.Features.Reports.Query
{
    public record GenerateMemberQrQuery(string MemberId) : IRequest<byte[]>;

    public class GenerateMemberQrQueryHandler : IRequestHandler<GenerateMemberQrQuery, byte[]>
    {
        private readonly IReportExportService _reportExportService;

        public GenerateMemberQrQueryHandler(IReportExportService reportExportService)
        {
            _reportExportService = reportExportService
                ?? throw new ArgumentNullException(nameof(reportExportService));
        }

        public Task<byte[]> Handle(GenerateMemberQrQuery request, CancellationToken cancellationToken)
            => _reportExportService.GenerateMemberQrPngAsync(request.MemberId, cancellationToken);
    }
}
