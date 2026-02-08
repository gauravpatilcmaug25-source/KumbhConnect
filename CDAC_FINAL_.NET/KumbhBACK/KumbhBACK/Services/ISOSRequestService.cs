using KumbhBACK.DTOs;

namespace KumbhBACK.Services
{
    public interface ISOSRequestService
    {
        void CreateSOS(SOSRequestCreateDTO dto);
        List<SOSRequestResponseDTO> GetAllSOS();
        bool UpdateStatus(int sosId, string status);

        bool DeleteSOS(int sosId);

        bool UpdateSOS(int id, SOSRequestUpdateDTO dto);
        List<SOSRequestResponseDTO> GetSOSByUser(int userId);


    }
}
