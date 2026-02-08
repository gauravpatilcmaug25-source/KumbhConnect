using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class SOSRequestCreateDTO
    {
        [Required]
        public int UserId { get; set; }

        [Required]
        public string EmergencyType { get; set; }

        [Required]
        [StringLength(100)]
        public string IssueType { get; set; }

        [Required]
        [StringLength(200)]
        public string LocationText { get; set; }
    }
}
