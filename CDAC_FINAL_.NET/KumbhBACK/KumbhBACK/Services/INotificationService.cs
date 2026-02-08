using KumbhBACK.DTOs;

namespace KumbhBACK.Services
{
    public interface INotificationService
    {
        NotificationResponseDTO Create(NotificationRequestDTO dto);
        List<NotificationResponseDTO> GetAll();

        void Update(int id, NotificationUpdateDTO dto);
        void Delete(int id);
    }
}
