using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class NotificationUpdateDTO
    {
        [Required(ErrorMessage = "Title is required")]
        [StringLength(100)]
        [RegularExpression(@"^[A-Za-z0-9 ,.()\-]+$")]
        public string Title { get; set; }

        [Required(ErrorMessage = "Message is required")]
        [StringLength(300)]
        public string Message { get; set; }
    }
}
