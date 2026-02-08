using Microsoft.AspNetCore.Mvc;
using KumbhBACK.DTOs;
using KumbhBACK.Services;

namespace KumbhBACK.Controllers
{
    [ApiController]
    [Route("api/notifications")]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _service;

        public NotificationsController(INotificationService service)
        {
            _service = service;
        }

        // POST /api/notifications
        [HttpPost]
        public IActionResult Create(NotificationRequestDTO dto)
        {
            var response = _service.Create(dto);
            return Ok(new
            {
                message = "Notification added successfully"
            });
        }

        // GET /api/notifications
        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_service.GetAll());
        }

        // PUT /api/notifications/{id}
        [HttpPut("{id}")]
        public IActionResult Update(int id, NotificationUpdateDTO dto)
        {
            _service.Update(id, dto);
            return Ok(new { message = "Notification updated successfully" });
        }

        // DELETE /api/notifications/{id}
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            _service.Delete(id);
            return Ok(new { message = "Notification deleted successfully" });
        }
    }
}
