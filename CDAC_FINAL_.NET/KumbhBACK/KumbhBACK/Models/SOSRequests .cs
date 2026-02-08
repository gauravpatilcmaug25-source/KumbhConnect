using KumbhBACK.API.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace KumbhBACK.Models
{
    public class SOSRequests
    {
        [Key]
        public int SOSId { get; set; }

        // Foreign Key → Users table
        [Required(ErrorMessage = "UserId is required")]
        public int UserId { get; set; }

        [Required(ErrorMessage = "IssueType is required")]
        [StringLength(100, ErrorMessage = "IssueType max length is 100")]
        [RegularExpression(@"^[A-Za-z ]+$",
            ErrorMessage = "IssueType must contain only letters and spaces")]
        public string IssueType { get; set; }

        [Required(ErrorMessage = "LocationText is required")]
        [StringLength(200, ErrorMessage = "LocationText max length is 200")]
        public string LocationText { get; set; }

        [Required(ErrorMessage = "Status is required")]
        [RegularExpression(@"^(OPEN|IN_PROGRESS|RESOLVED)$",
            ErrorMessage = "Status must be OPEN, IN_PROGRESS, or RESOLVED")]
        public string Status { get; set; }

        [Required(ErrorMessage = "EmergencyType is required")]
        [StringLength(50)]
        public string EmergencyType { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        [JsonIgnore]
        // Navigation property (FK mapping)
        [ForeignKey("UserId")]
        public User? User { get; set; }
    }
}

