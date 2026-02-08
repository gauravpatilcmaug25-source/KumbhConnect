using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class SOSRequestUpdateDTO
    {
        [Required]
        [StringLength(100)]
        public string IssueType { get; set; }

        [Required]
        [StringLength(200)]
        public string LocationText { get; set; }
    }
}
