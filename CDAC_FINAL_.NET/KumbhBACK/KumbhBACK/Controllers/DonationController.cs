
using KumbhBACK.Data;
using KumbhBACK.DTOs;
using KumbhBACK.Models;
using KumbhConnect.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace KumbhBACK.Controllers
{
    [ApiController]
    [Route("api/donations")]
    public class DonationController : ControllerBase
    {
        private readonly ApplicationDbContext context;

        public DonationController(ApplicationDbContext context)
        {
            this.context = context;
        }

        // PUBLIC DONATION
        [HttpPost]
        public async Task<IActionResult> Donate(DonationCreateDto dto)
        {
            var donation = new Donation
            {
                DonorName = dto.DonorName,
                MobileNumber = dto.MobileNumber,
                Address = dto.Address,
                Amount = dto.Amount,
                PaymentId = Guid.NewGuid().ToString(), // Razorpay later
                Status = "SUCCESS"
            };

            context.Donations.Add(donation);
            await context.SaveChangesAsync();

            return Ok(new DonationResponseDto
            {
                DonationId = donation.DonationId,
                DonorName = donation.DonorName,
                Amount = donation.Amount,
                Status = donation.Status,
                CreatedAt = donation.CreatedAt
            });
        }

        // ADMIN VIEW
        [HttpGet("admin")]
        public IActionResult GetAllDonations()
        {
            return Ok(context.Donations
                .OrderByDescending(d => d.CreatedAt)
                .ToList());
        }

        [HttpGet("{id}/invoice")]
        public IActionResult DownloadInvoice(int id, InvoiceService invoiceService)
        {
            var donation = context.Donations.FirstOrDefault(d => d.DonationId == id);

            if (donation == null)
                return NotFound("Donation not found");

            var pdfBytes = invoiceService.GenerateInvoice(donation);

            return File(
                pdfBytes,
                "application/pdf",
                $"Donation_Invoice_{donation.DonationId}.pdf"
            );
        }

    }
}
