using Application.Dtos;
using Application.Interfaces;
using Dapper;
using Domain.Entities;
using Microsoft.Extensions.Logging;
using System.Data;

namespace Infrastructure.Repository
{
    public class GymReadRepository : IGymReadRepository
    {
        private readonly IDbConnection _dbConnection;
        private readonly ILogger<GymReadRepository> _logger;

        public GymReadRepository(
            IDbConnection dbConnection,
            ILogger<GymReadRepository> logger)
        {
            _dbConnection = dbConnection ?? throw new ArgumentNullException(nameof(dbConnection));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<GymStateResponse> GetFullGymStateAsync(CancellationToken cancellationToken)
        {
            try
            {
                using var multi = await _dbConnection.QueryMultipleAsync(
                    new CommandDefinition(
                        Constants.Constants.GymRead.GetFullGymState,
                        commandType: CommandType.StoredProcedure,
                        cancellationToken: cancellationToken));

                var gymInfoRow = (await multi.ReadAsync<GymInfo>()).FirstOrDefault();
                var plans = (await multi.ReadAsync<Plan>()).ToList();
                var staff = (await multi.ReadAsync<Staff>()).ToList();
                var members = (await multi.ReadAsync<Member>()).ToList();
                var transactions = (await multi.ReadAsync<GymTransaction>()).ToList();
                var salarySlips = (await multi.ReadAsync<SalarySlip>()).ToList();
                var housekeepingTasks = (await multi.ReadAsync<HousekeepingTask>()).ToList();
                var maintenanceIssues = (await multi.ReadAsync<MaintenanceIssue>()).ToList();
                var notifications = (await multi.ReadAsync<NotificationItem>()).ToList();
                var gateways = (await multi.ReadAsync<GatewayConfig>()).ToList();
                var attendanceLogs = (await multi.ReadAsync<AttendanceLog>()).ToList();
                var punchLogs = (await multi.ReadAsync<StaffPunchLog>()).ToList();
                var requirements = (await multi.ReadAsync<MaterialRequirement>()).ToList();
                var calendarEntries = (await multi.ReadAsync<StaffAttendanceCalendarEntry>()).ToList();
                var tickets = (await multi.ReadAsync<ItSupportTicket>()).ToList();
                var expenses = (await multi.ReadAsync<Expense>()).ToList();

                return new GymStateResponse
                {
                    GymInfo = gymInfoRow == null
                        ? null
                        : new GymInfoResponse
                        {
                            Name = gymInfoRow.Name,
                            Tagline = gymInfoRow.Tagline,
                            Address = gymInfoRow.Address,
                            Phone = gymInfoRow.Phone,
                            Email = gymInfoRow.Email,
                            Gstin = gymInfoRow.Gstin,
                            MaxCapacity = gymInfoRow.MaxCapacity,
                            CurrentOccupancy = gymInfoRow.CurrentOccupancy,
                            Coords = new CoordsResponse { Lat = gymInfoRow.Lat, Lng = gymInfoRow.Lng },
                            GeofenceRadiusMeters = gymInfoRow.GeofenceRadiusMeters > 0 ? gymInfoRow.GeofenceRadiusMeters : 10
                        },
                    Plans = plans.Select(DtoMapper.MapPlan).ToList(),
                    Staff = staff.Select(DtoMapper.MapStaff).ToList(),
                    Members = members.Select(DtoMapper.MapMember).ToList(),
                    Transactions = transactions.Select(DtoMapper.MapTransaction).ToList(),
                    SalarySlips = salarySlips.Select(s => new SalarySlipResponse
                    {
                        Id = s.Id,
                        StaffId = s.StaffId,
                        StaffName = s.StaffName,
                        Role = s.Role,
                        Month = s.Month,
                        BasePay = s.BasePay,
                        BonusOrCommission = s.BonusOrCommission,
                        Deductions = s.Deductions,
                        NetPay = s.NetPay,
                        Status = s.Status,
                        PaidAt = s.PaidAt.ToString("O"),
                        PaymentMode = s.PaymentMode
                    }).ToList(),
                    HousekeepingTasks = housekeepingTasks.Select(h => new HousekeepingTaskResponse
                    {
                        Id = h.Id,
                        Zone = h.Zone,
                        Task = h.Task,
                        AssignedTo = h.AssignedTo,
                        ShiftSlot = h.ShiftSlot,
                        Priority = h.Priority,
                        Completed = h.Completed,
                        LastUpdated = h.LastUpdated.ToString("O")
                    }).ToList(),
                    MaintenanceIssues = maintenanceIssues.Select(i => new MaintenanceIssueResponse
                    {
                        Id = i.Id,
                        Zone = i.Zone,
                        Equipment = i.Equipment,
                        Description = i.Description,
                        Severity = i.Severity,
                        ReportedBy = i.ReportedBy,
                        Status = i.Status,
                        EstimatedCost = i.EstimatedCost,
                        CreatedAt = i.CreatedAt.ToString("O")
                    }).ToList(),
                    Notifications = notifications.Select(n => new NotificationResponse
                    {
                        Id = n.Id,
                        Title = n.Title,
                        Message = n.Message,
                        Severity = n.Severity,
                        Audience = n.Audience,
                        TargetUserId = n.TargetUserId,
                        Read = n.IsRead,
                        CreatedAt = n.CreatedAt.ToString("O")
                    }).ToList(),
                    Gateways = gateways.Select(gw => new GatewayConfigResponse
                    {
                        Id = gw.Id,
                        Name = gw.Name,
                        Subtitle = gw.Subtitle,
                        Enabled = gw.Enabled,
                        Mode = gw.Mode,
                        FeePercent = gw.FeePercent,
                        MerchantId = gw.MerchantId,
                        Vpa = gw.Vpa,
                        SettlementCycle = gw.SettlementCycle
                    }).ToList(),
                    AttendanceLogs = attendanceLogs.Select(DtoMapper.MapAttendance).ToList(),
                    StaffPunchLogs = punchLogs.Select(DtoMapper.MapPunch).ToList(),
                    MaterialRequirements = requirements.Select(r => new MaterialRequirementResponse
                    {
                        Id = r.Id,
                        ItemName = r.ItemName,
                        Category = r.Category,
                        Quantity = r.Quantity,
                        Urgency = r.Urgency,
                        Notes = r.Notes ?? string.Empty,
                        RequestedBy = r.RequestedBy,
                        Status = r.Status,
                        CreatedAt = r.CreatedAt.ToString("O")
                    }).ToList(),
                    StaffAttendanceCalendar = calendarEntries.Select(c => new StaffAttendanceCalendarResponse
                    {
                        Id = c.Id,
                        StaffId = c.StaffId,
                        StaffName = c.StaffName,
                        Role = c.Role,
                        WorkDate = c.WorkDate,
                        DayStatus = c.DayStatus,
                        PunchInTime = c.PunchInTime,
                        PunchOutTime = c.PunchOutTime,
                        HoursWorked = c.HoursWorked,
                        RequestType = c.RequestType ?? "None",
                        RequestStatus = c.RequestStatus ?? "None",
                        Reason = c.Reason ?? string.Empty
                    }).ToList(),
                    ItSupportTickets = tickets.Select(t => new ItSupportTicketResponse
                    {
                        Id = t.Id,
                        Title = t.Title,
                        Category = t.Category,
                        Priority = t.Priority,
                        Description = t.Description,
                        RaisedById = t.RaisedById,
                        RaisedByName = t.RaisedByName,
                        RaisedByRole = t.RaisedByRole,
                        AssignedVendor = t.AssignedVendor,
                        Status = t.Status,
                        ResolutionNote = t.ResolutionNote ?? string.Empty,
                        CreatedAt = t.CreatedAt.ToString("O")
                    }).ToList(),
                    Expenses = expenses.Select(DtoMapper.MapExpense).ToList()
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving full gym state");
                throw;
            }
        }

        public async Task<AdminLiveMovementResponse> GetAdminLiveMovementAsync(CancellationToken cancellationToken)
        {
            var todayDate = DateTime.UtcNow.ToString("yyyy-MM-dd");

            using var multi = await _dbConnection.QueryMultipleAsync(
                new CommandDefinition(
                    Constants.Constants.GymRead.GetAdminLiveMovement,
                    new { TodayDate = todayDate },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            var revRow = await multi.ReadFirstOrDefaultAsync<dynamic>();
            var membersIn = (await multi.ReadAsync<Member>()).ToList();
            var staffIn = (await multi.ReadAsync<Staff>()).ToList();
            var attToday = (await multi.ReadAsync<AttendanceLog>()).ToList();
            var punchToday = (await multi.ReadAsync<StaffPunchLog>()).ToList();

            return new AdminLiveMovementResponse
            {
                TodayDate = todayDate,
                TodaysRevenue = (int)(revRow?.TodaysRevenue ?? 0),
                TotalRevenue = (int)(revRow?.TotalRevenue ?? 0),
                MembersInNow = membersIn.Select(DtoMapper.MapMember).ToList(),
                StaffOnDuty = staffIn.Select(DtoMapper.MapStaff).ToList(),
                TodaysAttendance = attToday.Select(DtoMapper.MapAttendance).ToList(),
                TodaysStaffPunches = punchToday.Select(DtoMapper.MapPunch).ToList()
            };
        }

        public async Task<AuditTrailResponse> GetAuditTrailAsync(CancellationToken cancellationToken)
        {
            var rows = await _dbConnection.QueryAsync<dynamic>(
                new CommandDefinition(
                    Constants.Constants.GymRead.GetAuditTrail,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new AuditTrailResponse
            {
                AuditTrail = rows.Select(r => new AuditTrailEntryResponse
                {
                    EntityType = r.EntityType,
                    RecordId = r.RecordId,
                    RecordLabel = r.RecordLabel,
                    IsDeleted = Convert.ToBoolean(r.IsDeleted),
                    CreatedAt = r.CreatedAt is DateTime ca ? ca.ToString("O") : null,
                    CreatedBy = r.CreatedBy ?? "SYSTEM",
                    ModifiedDate = r.ModifiedDate is DateTime md ? md.ToString("O") : null,
                    ModifiedBy = r.ModifiedBy,
                    DeletedDate = r.DeletedDate is DateTime dd ? dd.ToString("O") : null,
                    DeletedBy = r.DeletedBy
                }).ToList()
            };
        }
    }
}
