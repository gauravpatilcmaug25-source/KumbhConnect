using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.DTOs
{
    public class SOSRequestDeleteDTO
    {
        [Required]
        public int SOSId { get; set; }
    }
}
