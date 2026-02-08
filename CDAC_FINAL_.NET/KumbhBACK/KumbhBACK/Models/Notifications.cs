using KumbhBACK.API.Models;
using KumbhBACK.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace KumbhBACK.Models
{
    public class Notifications
    {
        [Key]
        public int NotificationId { get; set; }

        [Required(ErrorMessage = "Title is required")]
        [StringLength(100, ErrorMessage = "Title max length is 100")]
        [RegularExpression(@"^[A-Za-z0-9 ,.()\-]+$",
            ErrorMessage = "Title contains invalid characters")]
        public string Title { get; set; }

        [Required(ErrorMessage = "Message is required")]
        [StringLength(300, ErrorMessage = "Message max length is 300")]
        public string Message { get; set; }

        // Foreign Key → Users table
        [Required(ErrorMessage = "CreatedBy is required")]
        public int CreatedBy { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        [JsonIgnore]
        // Navigation property
        [ForeignKey("CreatedBy")]
        public User? User { get; set; }

    }
}
