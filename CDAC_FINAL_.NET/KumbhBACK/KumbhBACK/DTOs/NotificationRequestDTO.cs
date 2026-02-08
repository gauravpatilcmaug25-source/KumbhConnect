using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class NotificationRequestDTO
    {
        [Required(ErrorMessage = "Title is required")]
        [StringLength(100, ErrorMessage = "Title max length is 100")]
        [RegularExpression(@"^[A-Za-z0-9 ,.()\-]+$",
            ErrorMessage = "Title contains invalid characters")]
        public string Title { get; set; }

        [Required(ErrorMessage = "Message is required")]
        [StringLength(300, ErrorMessage = "Message max length is 300")]
        public string Message { get; set; }

        [Required(ErrorMessage = "CreatedBy is required")]
        public int CreatedBy { get; set; }
    }
}
