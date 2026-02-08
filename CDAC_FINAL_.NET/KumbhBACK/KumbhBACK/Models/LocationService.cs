using System.ComponentModel.DataAnnotations;

namespace KumbhBACK.API.Models
{
    public class LocationService
    {
        [Key]
        public int LocationId { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string Type { get; set; } // Hospital, Police, Parking, etc.  
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }
}