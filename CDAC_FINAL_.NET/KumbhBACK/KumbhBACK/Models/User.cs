using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.Models
{
    public class User
    {
        [Key]
        public int UserId { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        public string PasswordHash { get; set; }

        [Required]
        public string Role { get; set; } // DEVOTEE, AUTHORITY, ADMIN
        [Required]
        [StringLength(15)]
        [RegularExpression(@"^[0-9]{10,15}$", ErrorMessage = "Invalid mobile number")]
        public string MobileNumber { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
