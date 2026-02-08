using KumbhBACK.Data;
using KumbhBACK.DTOs;
using KumbhBACK.Models;
using Microsoft.EntityFrameworkCore;

namespace KumbhBACK.Services
{
    public class SOSRequestService : ISOSRequestService
    {
        private readonly ApplicationDbContext _context;

        public SOSRequestService(ApplicationDbContext context)
        {
            _context = context;
        }


        public void CreateSOS(SOSRequestCreateDTO dto)
        {
            var sos = new SOSRequests
            {
                UserId = dto.UserId,
                IssueType = dto.IssueType,
                LocationText = dto.LocationText,
                EmergencyType = dto.EmergencyType,
                Status = "OPEN",
                CreatedAt = DateTime.Now
            };

            _context.SOSRequests.Add(sos);
            _context.SaveChanges();
        }

        public List<SOSRequestResponseDTO> GetAllSOS()
        {
            return _context.SOSRequests
                .Include(s => s.User)
    .Select(s => new SOSRequestResponseDTO
    {
                    SOSId = s.SOSId,
                    UserId = s.UserId,
                    IssueType = s.IssueType,
                    LocationText = s.LocationText,
                    EmergencyType = s.EmergencyType,
                    MobileNumber = s.User.MobileNumber,
                    Status = s.Status,
                    CreatedAt = s.CreatedAt
                })
                .ToList();
        }

        public List<SOSRequestResponseDTO> GetSOSByUser(int userId)
        {
            return _context.SOSRequests
                .Where(s => s.UserId == userId)
                .Select(s => new SOSRequestResponseDTO
                {
                    SOSId = s.SOSId,
                    UserId = s.UserId,
                    EmergencyType = s.EmergencyType,
                    IssueType = s.IssueType,
                    LocationText = s.LocationText,
                    Status = s.Status,
                    CreatedAt = s.CreatedAt
                })
                .ToList();
        }


        public bool UpdateStatus(int sosId, string status)
        {
            var sos = _context.SOSRequests.Find(sosId);
            if (sos == null)
                return false;

            sos.Status = status;
            _context.SaveChanges();
            return true;
        }
        public bool UpdateSOS(int id, SOSRequestUpdateDTO dto)
        {
            var sos = _context.SOSRequests.Find(id);
            if (sos == null)
                return false;

            sos.IssueType = dto.IssueType;
            sos.LocationText = dto.LocationText;


            _context.SaveChanges();
            return true;
        }

        public bool DeleteSOS(int sosId)
        {
            var sos = _context.SOSRequests.Find(sosId);
            if (sos == null)
                return false;

            _context.SOSRequests.Remove(sos);
            _context.SaveChanges();
            return true;
        }

    }
}
