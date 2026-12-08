using Application.Dtos;

namespace Application.Interfaces
{
    public interface IStaffRepository
    {
        Task<object> CreateStaffAsync(StaffRequest request, CancellationToken cancellationToken);

        Task<object> PunchStaffLocationAsync(
            string staffId,
            PunchStaffLocationRequest request,
            CancellationToken cancellationToken);

        Task<object> SetStaffOpenLocationAsync(
            string staffId,
            bool openLocationAllowed,
            string actor,
            CancellationToken cancellationToken);

        Task<object> SubmitAttendanceRequestAsync(
            string staffId,
            AttendanceRequest request,
            CancellationToken cancellationToken);

        Task<object> ReviewAttendanceRequestAsync(
            string calendarId,
            string decision,
            CancellationToken cancellationToken);

        Task<object> GenerateSalarySlipAsync(
            GenerateSalarySlipRequest request,
            CancellationToken cancellationToken);
    }
}
