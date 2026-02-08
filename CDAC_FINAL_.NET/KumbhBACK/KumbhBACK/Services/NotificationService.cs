using KumbhBACK.Data;
using KumbhBACK.DTOs;
using KumbhBACK.Models;

namespace KumbhBACK.Services
{
    public class NotificationService : INotificationService
    {
        private readonly ApplicationDbContext _context;

        public NotificationService(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST
        public NotificationResponseDTO Create(NotificationRequestDTO dto)
        {
            var notification = new Notifications
            {
                Title = dto.Title,
                Message = dto.Message,
                CreatedBy = dto.CreatedBy
            };

            _context.Notifications.Add(notification);
            _context.SaveChanges();

            return new NotificationResponseDTO
            {
                NotificationId = notification.NotificationId,
                Title = notification.Title,
                Message = notification.Message,
                CreatedAt = notification.CreatedAt
            };
        }

        // GET
        public List<NotificationResponseDTO> GetAll()
        {
            return _context.Notifications
                .Select(n => new NotificationResponseDTO
                {
                    NotificationId = n.NotificationId,
                    Title = n.Title,
                    Message = n.Message,
                    CreatedAt = n.CreatedAt
                })
                .ToList();
        }
        public void Update(int id, NotificationUpdateDTO dto)
        {
            var notification = _context.Notifications.Find(id);

            if (notification == null)
                throw new Exception("Notification not found");

            notification.Title = dto.Title;
            notification.Message = dto.Message;

            _context.SaveChanges();
        }

        public void Delete(int id)
        {
            var notification = _context.Notifications.Find(id);

            if (notification == null)
                throw new Exception("Notification not found");

            _context.Notifications.Remove(notification);
            _context.SaveChanges();
        }

    }
}
