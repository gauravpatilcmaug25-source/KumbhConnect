using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KumbhBACK.Data;
using KumbhBACK.DTOs;
using KumbhBACK.API.DTOs;

namespace KumbhBACK.API.Controllers
{
    [ApiController]
    [Route("api/locations")]
    public class LocationsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LocationsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("type/{type}")]
        public async Task<IActionResult> GetByType(string type)
        {
            var locations = await _context.LocationServices
                .Where(l => l.Type == type)
                .Select(l => new LocationServiceDto
                {
                    LocationId = l.LocationId,
                    Name = l.Name,
                    Type = l.Type,
                    Latitude = l.Latitude,
                    Longitude = l.Longitude
                })
                .ToListAsync();

            var response = new ApiResponse<List<LocationServiceDto>>(
                true,
                "Locations fetched successfully",
                locations
            );

            return Ok(response);
        }
    }
}