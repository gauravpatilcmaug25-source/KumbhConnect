namespace KumbhBACK.DTOs
{
    public class NotificationResponseDTO
    {
        public int NotificationId { get; set; }
        public string Title { get; set; }
        public string Message { get; set; }
       // public int CreatedBy { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
