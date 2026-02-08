using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class SOSRequestStatusUpdateDTO
    {
       // [Required]
        //public int SOSId { get; set; }

        [Required]
        [RegularExpression("OPEN|IN_PROGRESS|RESOLVED",
            ErrorMessage = "Status must be OPEN, IN_PROGRESS or RESOLVED")]
        public string Status { get; set; }
    }
}
