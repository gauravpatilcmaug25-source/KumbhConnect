using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class RegisterDto
    {
        [Required]
        public string Name { get; set; }

        [Required, EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }
        [Required]
        [RegularExpression(@"^[6-9]\d{9}$", ErrorMessage = "Invalid mobile number")]
        public string MobileNumber { get; set; }
        [Required]
        public string Role { get; set; } // DEVOTEE, AUTHORITY, ADMIN
    }
}
                                                                                                          