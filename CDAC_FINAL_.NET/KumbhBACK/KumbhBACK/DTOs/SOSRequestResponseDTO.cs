namespace KumbhBACK.DTOs
{
    public class SOSRequestResponseDTO
    {
        public int SOSId { get; set; }
        public int UserId { get; set; }
        public string Name { get; set; }
        public string IssueType { get; set; }
        public string EmergencyType { get; set; }
        public string MobileNumber { get; set; }
        public string LocationText { get; set; }
        public string Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
