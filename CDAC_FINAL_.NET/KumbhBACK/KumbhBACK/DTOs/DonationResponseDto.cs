namespace KumbhBACK.DTOs
{
    public class DonationResponseDto
    {
        public int DonationId { get; set; }
        public string DonorName { get; set; }
        public decimal Amount { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
