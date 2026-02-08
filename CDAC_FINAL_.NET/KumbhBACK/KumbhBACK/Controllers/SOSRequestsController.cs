using Microsoft.AspNetCore.Mvc;
using KumbhBACK.DTOs;
using KumbhBACK.Services;

namespace KumbhBACK.Controllers
{
    [ApiController]
    [Route("api/sos")]
    public class SOSRequestsController : ControllerBase
    {
        private readonly ISOSRequestService _service;

        public SOSRequestsController(ISOSRequestService service)
        {
            _service = service;
        }

        [HttpPost]
        public IActionResult CreateSOS(SOSRequestCreateDTO dto)
        {
            _service.CreateSOS(dto);
            return Ok(new { message = "SOS requested successfully" });
        }

        [HttpGet]
        public IActionResult GetAllSOS()
        {
            return Ok(_service.GetAllSOS());
        }

        [HttpPut("{id}/status")]
        public IActionResult UpdateStatus(int id, SOSRequestStatusUpdateDTO dto)
        {
            var updated = _service.UpdateStatus(id, dto.Status);

            if (!updated)
                return NotFound("SOS request not found");

            return Ok(new { message = "SOS status updated successfully" });
        }

        // GET /api/sos/user/{userId}
        [HttpGet("user/{userId}")]
        public IActionResult GetSOSByUser(int userId)
        {
            var sosList = _service.GetSOSByUser(userId);
            return Ok(sosList);
        }

        // UPDATE /api/sos/{id}
        [HttpPut("{id}")]
        public IActionResult UpdateSOS(int id, SOSRequestUpdateDTO dto)
        {
            var updated = _service.UpdateSOS(id, dto);

            if (!updated)
                return NotFound("SOS request not found");

            return Ok(new { message = "SOS request updated successfully" });
        }


        // DELETE /api/sos/{id}
        [HttpDelete("{id}")]
        public IActionResult DeleteSOS(int id)
        {
            var deleted = _service.DeleteSOS(id);

            if (!deleted)
                return NotFound(new { message = "SOS request not found" });

            return Ok(new { message = "SOS request deleted successfully" });
        }

    }
}
