using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.Models
{
    public class Donation
    {
        public int DonationId { get; set; }

        [Required]
        [StringLength(100)]
        public string DonorName { get; set; }

        [Required]
        [StringLength(15)]
        public string MobileNumber { get; set; }

        [Required]
        [StringLength(250)]
        public string Address { get; set; }

        [Required]
        public decimal Amount { get; set; }

        public string PaymentId { get; set; }   // Razorpay later
        public string Status { get; set; } = "SUCCESS";

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
