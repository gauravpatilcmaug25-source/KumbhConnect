using iText.IO.Font.Constants;
using iText.Kernel.Font;
using iText.Kernel.Pdf;
using iText.Layout;
using iText.Layout.Element;
using KumbhBACK.Models;


namespace KumbhConnect.API.Services
{
    public class InvoiceService
    {
        public byte[] GenerateInvoice(Donation donation)
        {
            using var ms = new MemoryStream();

            var writer = new PdfWriter(ms);
            var pdf = new PdfDocument(writer);
            var doc = new Document(pdf);

            var bold = PdfFontFactory.CreateFont(StandardFonts.HELVETICA_BOLD);
            var normal = PdfFontFactory.CreateFont(StandardFonts.HELVETICA);

            // Header
            doc.Add(new Paragraph("KumbhConnect – Donation Receipt")
                .SetFont(bold)
                .SetFontSize(18)
                .SetTextAlignment(iText.Layout.Properties.TextAlignment.CENTER));

            doc.Add(new Paragraph("\n"));

            // Info Table (2 columns)
            var table = new Table(2).UseAllAvailableWidth();

            void AddRow(string label, string value)
            {
                table.AddCell(new Cell().Add(new Paragraph(label).SetFont(bold)));
                table.AddCell(new Cell().Add(new Paragraph(value).SetFont(normal)));
            }

            AddRow("Donation ID", donation.DonationId.ToString());
            AddRow("Donor Name", donation.DonorName);
            AddRow("Mobile Number", donation.MobileNumber);
            AddRow("Address", donation.Address ?? "N/A");
            AddRow("Payment ID", donation.PaymentId);
            AddRow("Date", donation.CreatedAt.ToString("dd-MM-yyyy HH:mm"));

            doc.Add(table);

            doc.Add(new Paragraph("\n"));

            // Amount Highlight
            doc.Add(new Paragraph($"Total Amount: ₹{donation.Amount}")
                .SetFont(bold)
                .SetFontSize(14)
                .SetTextAlignment(iText.Layout.Properties.TextAlignment.RIGHT));

            doc.Add(new Paragraph("\n"));

            // Footer
            doc.Add(new Paragraph("Thank you for your generous contribution.")
                .SetTextAlignment(iText.Layout.Properties.TextAlignment.CENTER));

            doc.Add(new Paragraph("This is a system-generated receipt.")
                .SetFontSize(9)
                .SetTextAlignment(iText.Layout.Properties.TextAlignment.CENTER));

            doc.Close();
            return ms.ToArray();
        }

    }
}
