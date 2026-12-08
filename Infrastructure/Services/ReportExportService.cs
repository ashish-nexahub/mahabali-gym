using Application.Interfaces;
using ClosedXML.Excel;
using QRCoder;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace Infrastructure.Services
{
    public class ReportExportService : IReportExportService
    {
        private readonly IGymReadRepository _gymReadRepository;

        public ReportExportService(IGymReadRepository gymReadRepository)
        {
            _gymReadRepository = gymReadRepository
                ?? throw new ArgumentNullException(nameof(gymReadRepository));
        }

        public async Task<byte[]> GenerateCaTaxExcelAsync(
            string? financialYear,
            string regime,
            CancellationToken cancellationToken)
        {
            var state = await _gymReadRepository.GetFullGymStateAsync(cancellationToken);

            var capturedTxns = state.Transactions
                .Where(t => t.Status == "Captured")
                .ToList();

            var grossRevenue = capturedTxns.Sum(t => t.Amount);
            var taxableSales = capturedTxns.Sum(t => t.BaseAmount);
            var outputGst = capturedTxns.Sum(t => t.GstAmount);

            var totalExpenses = state.Expenses.Sum(e => e.Amount);
            var expenseBase = state.Expenses.Sum(e => e.BaseAmount);
            var inputGst = state.Expenses.Sum(e => e.GstInputAmount);

            var netProfit = Math.Max(0, taxableSales - expenseBase);

            using var workbook = new XLWorkbook();

            var summarySheet = workbook.Worksheets.Add("CA Tax Summary");
            summarySheet.Cell(1, 1).Value = "Mahabali Gym — CA Income Tax & GST Summary";
            summarySheet.Cell(1, 1).Style.Font.Bold = true;
            summarySheet.Cell(1, 1).Style.Font.FontSize = 14;

            summarySheet.Cell(2, 1).Value = "GSTIN";
            summarySheet.Cell(2, 2).Value = state.GymInfo?.Gstin ?? "N/A";
            summarySheet.Cell(3, 1).Value = "Financial Year";
            summarySheet.Cell(3, 2).Value = string.IsNullOrWhiteSpace(financialYear) ? "FY 2026-27" : financialYear;
            summarySheet.Cell(4, 1).Value = "Tax Regime";
            summarySheet.Cell(4, 2).Value = regime;

            var rows = new (string Label, int Amount)[]
            {
                ("Gross Captured Revenue (Incl. GST)", grossRevenue),
                ("Taxable Membership & PT Sales (Excl. GST)", taxableSales),
                ("Output GST Collected (18%)", outputGst),
                ("Total Recorded Operating Expenses", totalExpenses),
                ("Deductible Operating Expenses (Base)", expenseBase),
                ("Input GST Credit (ITC)", inputGst),
                ("Net Taxable Business Profit", netProfit)
            };

            summarySheet.Cell(6, 1).Value = "Particulars";
            summarySheet.Cell(6, 2).Value = "Amount (INR)";
            summarySheet.Range(6, 1, 6, 2).Style.Font.Bold = true;

            for (var i = 0; i < rows.Length; i++)
            {
                summarySheet.Cell(7 + i, 1).Value = rows[i].Label;
                summarySheet.Cell(7 + i, 2).Value = rows[i].Amount;
            }
            summarySheet.Columns().AdjustToContents();

            var revSheet = workbook.Worksheets.Add("Revenue Ledger");
            revSheet.Cell(1, 1).Value = "Receipt No";
            revSheet.Cell(1, 2).Value = "Member";
            revSheet.Cell(1, 3).Value = "Item";
            revSheet.Cell(1, 4).Value = "Gateway";
            revSheet.Cell(1, 5).Value = "Base (INR)";
            revSheet.Cell(1, 6).Value = "GST (INR)";
            revSheet.Cell(1, 7).Value = "Total (INR)";
            revSheet.Row(1).Style.Font.Bold = true;

            for (var i = 0; i < capturedTxns.Count; i++)
            {
                var t = capturedTxns[i];
                revSheet.Cell(i + 2, 1).Value = t.ReceiptNo;
                revSheet.Cell(i + 2, 2).Value = t.MemberName;
                revSheet.Cell(i + 2, 3).Value = t.Item;
                revSheet.Cell(i + 2, 4).Value = t.Gateway;
                revSheet.Cell(i + 2, 5).Value = t.BaseAmount;
                revSheet.Cell(i + 2, 6).Value = t.GstAmount;
                revSheet.Cell(i + 2, 7).Value = t.Amount;
            }
            revSheet.Columns().AdjustToContents();

            var expSheet = workbook.Worksheets.Add("Expenses Ledger");
            expSheet.Cell(1, 1).Value = "Expense ID";
            expSheet.Cell(1, 2).Value = "Date";
            expSheet.Cell(1, 3).Value = "Category";
            expSheet.Cell(1, 4).Value = "Title";
            expSheet.Cell(1, 5).Value = "Vendor";
            expSheet.Cell(1, 6).Value = "Base (INR)";
            expSheet.Cell(1, 7).Value = "GST Input (INR)";
            expSheet.Cell(1, 8).Value = "Total (INR)";
            expSheet.Row(1).Style.Font.Bold = true;

            for (var i = 0; i < state.Expenses.Count; i++)
            {
                var e = state.Expenses[i];
                expSheet.Cell(i + 2, 1).Value = e.Id;
                expSheet.Cell(i + 2, 2).Value = e.ExpenseDate;
                expSheet.Cell(i + 2, 3).Value = e.Category;
                expSheet.Cell(i + 2, 4).Value = e.Title;
                expSheet.Cell(i + 2, 5).Value = e.Vendor;
                expSheet.Cell(i + 2, 6).Value = e.BaseAmount;
                expSheet.Cell(i + 2, 7).Value = e.GstInputAmount;
                expSheet.Cell(i + 2, 8).Value = e.Amount;
            }
            expSheet.Columns().AdjustToContents();

            using var stream = new MemoryStream();
            workbook.SaveAs(stream);
            return stream.ToArray();
        }

        public async Task<byte[]> GenerateMemberQrPngAsync(
            string memberId,
            CancellationToken cancellationToken)
        {
            var state = await _gymReadRepository.GetFullGymStateAsync(cancellationToken);
            var member = state.Members.FirstOrDefault(m =>
                string.Equals(m.Id, memberId, StringComparison.OrdinalIgnoreCase));

            var payload = member != null
                ? $"MAHABALI|{member.Id}|{member.QrToken}|{member.Status}"
                : $"MAHABALI|{memberId}";

            using var qrGenerator = new QRCodeGenerator();
            using var qrData = qrGenerator.CreateQrCode(payload, QRCodeGenerator.ECCLevel.Q);
            var pngQr = new PngByteQRCode(qrData);
            return pngQr.GetGraphic(10);
        }

        public async Task<byte[]> GenerateMemberPassPdfAsync(
            string memberId,
            CancellationToken cancellationToken)
        {
            var state = await _gymReadRepository.GetFullGymStateAsync(cancellationToken);
            var member = state.Members.FirstOrDefault(m =>
                string.Equals(m.Id, memberId, StringComparison.OrdinalIgnoreCase))
                ?? throw new KeyNotFoundException($"Member '{memberId}' not found.");

            var qrPng = await GenerateMemberQrPngAsync(member.Id, cancellationToken);

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A5);
                    page.Margin(24);
                    page.PageColor(Colors.White);
                    page.DefaultTextStyle(x => x.FontSize(11).FontColor(Colors.Grey.Darken4));

                    page.Header().Column(col =>
                    {
                        col.Item().Text("MAHABALI GYM — DIGITAL ARENA PASS")
                            .FontSize(16).Bold().FontColor(Colors.Orange.Darken3);
                        col.Item().Text(state.GymInfo?.Address ?? "New Delhi")
                            .FontSize(9).FontColor(Colors.Grey.Darken1);
                    });

                    page.Content().PaddingVertical(16).Column(col =>
                    {
                        col.Spacing(8);
                        col.Item().Text($"Member ID: {member.Id}").Bold();
                        col.Item().Text($"Name: {member.Name}");
                        col.Item().Text($"Phone: {member.Phone}");
                        col.Item().Text($"Plan: {member.PlanName} ({member.Status})");
                        col.Item().Text($"Validity: {member.JoinDate} to {member.ExpiryDate}");
                        col.Item().Text($"Coach: {member.CoachName}");
                        col.Item().PaddingTop(10).AlignCenter().Width(140).Image(qrPng);
                        col.Item().AlignCenter().Text(member.QrToken).FontSize(9);
                    });

                    page.Footer().AlignCenter().Text("Powered by NexaHub Digital Operations")
                        .FontSize(8).FontColor(Colors.Grey.Medium);
                });
            });

            return document.GeneratePdf();
        }
    }
}
