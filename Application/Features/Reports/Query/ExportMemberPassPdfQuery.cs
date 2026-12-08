using Application.Interfaces;
using MediatR;

namespace Application.Features.Reports.Query
{
    public record ExportMemberPassPdfQuery(string MemberId) : IRequest<byte[]>;

    public class ExportMemberPassPdfQueryHandler : IRequestHandler<ExportMemberPassPdfQuery, byte[]>
    {
        private readonly IReportExportService _reportExportService;

        public ExportMemberPassPdfQueryHandler(IReportExportService reportExportService)
        {
            _reportExportService = reportExportService
                ?? throw new ArgumentNullException(nameof(reportExportService));
        }

        public Task<byte[]> Handle(ExportMemberPassPdfQuery request, CancellationToken cancellationToken)
            => _reportExportService.GenerateMemberPassPdfAsync(request.MemberId, cancellationToken);
    }
}
