using Application.Dtos;
using Application.Interfaces;
using Dapper;
using Domain.Entities;
using Domain.Extensions;
using System.Data;

namespace Infrastructure.Repository
{
    public class StaffRepository : IStaffRepository
    {
        private readonly IDbConnection _dbConnection;

        public StaffRepository(IDbConnection dbConnection)
        {
            _dbConnection = dbConnection ?? throw new ArgumentNullException(nameof(dbConnection));
        }

        public async Task<object> CreateStaffAsync(
            StaffRequest request,
            CancellationToken cancellationToken)
        {
            var isCoach = string.Equals(request.Role, "coach", StringComparison.OrdinalIgnoreCase);
            var defaultPwd = !string.IsNullOrWhiteSpace(request.Password)
                ? request.Password
                : (isCoach ? "coach123" : "hk123");

            var parameters = new DynamicParameters();
            parameters.Add("@Role", request.Role);
            parameters.Add("@Name", request.Name.Trim());
            parameters.Add("@Title", request.Title ?? (isCoach ? "Strength & Conditioning Coach" : "Facility Hygiene Specialist"));
            parameters.Add("@Phone", request.Phone ?? "+91 98110 99000");
            parameters.Add("@Shift", request.Shift ?? "06:00 AM – 02:00 PM");
            parameters.Add("@Specialty", request.Specialty ?? (isCoach ? "General Strength" : "Sanitization"));
            parameters.Add("@BaseSalary", request.BaseSalary ?? (isCoach ? 32000 : 16500));
            parameters.Add("@PasswordHash", defaultPwd.ToSha256Hex());

            var staff = await _dbConnection.QueryFirstOrDefaultAsync<Staff>(
                new CommandDefinition(
                    Constants.Constants.Staff.CreateStaff,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Staff creation failed.");

            return new
            {
                staff = new
                {
                    id = staff.Id,
                    role = staff.Role,
                    name = staff.Name
                }
            };
        }

        public async Task<object> PunchStaffLocationAsync(
            string staffId,
            PunchStaffLocationRequest request,
            CancellationToken cancellationToken)
        {
            var now = DateTime.Now;
            var parameters = new DynamicParameters();
            parameters.Add("@StaffId", staffId);
            parameters.Add("@Latitude", request.Latitude, DbType.Double);
            parameters.Add("@Longitude", request.Longitude, DbType.Double);
            parameters.Add("@LocationLabel", request.LocationLabel ?? string.Empty);
            parameters.Add("@PunchDate", now.ToString("yyyy-MM-dd"));
            parameters.Add("@PunchTime", now.ToString("hh:mm tt"));

            var punch = await _dbConnection.QueryFirstOrDefaultAsync<StaffPunchLog>(
                new CommandDefinition(
                    Constants.Constants.Staff.PunchStaffLocation,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Staff '{staffId}' not found.");

            return new
            {
                punchLog = DtoMapper.MapPunch(punch)
            };
        }

        public async Task<object> SetStaffOpenLocationAsync(
            string staffId,
            bool openLocationAllowed,
            string actor,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@StaffId", staffId);
            parameters.Add("@OpenLocationAllowed", openLocationAllowed);
            parameters.Add("@Actor", actor.NormalizeActor("ADMIN-01"));

            var staff = await _dbConnection.QueryFirstOrDefaultAsync<Staff>(
                new CommandDefinition(
                    Constants.Constants.Staff.SetStaffOpenLocation,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Staff '{staffId}' not found.");

            return new
            {
                staff = new
                {
                    id = staff.Id,
                    name = staff.Name,
                    openLocationAllowed = staff.OpenLocationAllowed
                }
            };
        }

        public async Task<object> SubmitAttendanceRequestAsync(
            string staffId,
            AttendanceRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@StaffId", staffId);
            parameters.Add("@WorkDate", request.WorkDate);
            parameters.Add("@RequestType", request.RequestType);
            parameters.Add("@Reason", request.Reason ?? string.Empty);

            var entry = await _dbConnection.QueryFirstOrDefaultAsync<StaffAttendanceCalendarEntry>(
                new CommandDefinition(
                    Constants.Constants.Staff.SubmitAttendanceRequest,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Staff '{staffId}' not found.");

            return new { calendarEntry = entry };
        }

        public async Task<object> ReviewAttendanceRequestAsync(
            string calendarId,
            string decision,
            CancellationToken cancellationToken)
        {
            var entry = await _dbConnection.QueryFirstOrDefaultAsync<StaffAttendanceCalendarEntry>(
                new CommandDefinition(
                    Constants.Constants.Staff.ReviewAttendanceRequest,
                    new { CalendarId = calendarId, Decision = decision },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { calendarEntry = entry };
        }

        public async Task<object> GenerateSalarySlipAsync(
            GenerateSalarySlipRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@StaffId", request.StaffId);
            parameters.Add("@Month", string.IsNullOrWhiteSpace(request.Month) ? "December 2026" : request.Month);
            parameters.Add("@BonusOrCommission", request.BonusOrCommission, DbType.Int32);
            parameters.Add("@Deductions", request.Deductions, DbType.Int32);
            parameters.Add("@PaymentMode", string.IsNullOrWhiteSpace(request.PaymentMode) ? "NEFT / Bank Transfer" : request.PaymentMode);

            var slip = await _dbConnection.QueryFirstOrDefaultAsync<SalarySlip>(
                new CommandDefinition(
                    Constants.Constants.Staff.GenerateSalarySlip,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Staff '{request.StaffId}' not found.");

            return new
            {
                slip = new SalarySlipResponse
                {
                    Id = slip.Id,
                    StaffId = slip.StaffId,
                    StaffName = slip.StaffName,
                    Role = slip.Role,
                    Month = slip.Month,
                    BasePay = slip.BasePay,
                    BonusOrCommission = slip.BonusOrCommission,
                    Deductions = slip.Deductions,
                    NetPay = slip.NetPay,
                    Status = slip.Status,
                    PaidAt = slip.PaidAt.ToString("O"),
                    PaymentMode = slip.PaymentMode
                }
            };
        }
    }
}
