namespace Application.Interfaces
{
    public interface IReportExportService
    {
        Task<byte[]> GenerateCaTaxExcelAsync(
            string? financialYear,
            string regime,
            CancellationToken cancellationToken);

        Task<byte[]> GenerateMemberPassPdfAsync(
            string memberId,
            CancellationToken cancellationToken);

        Task<byte[]> GenerateMemberQrPngAsync(
            string memberId,
            CancellationToken cancellationToken);
    }
}
