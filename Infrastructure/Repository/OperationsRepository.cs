using Application.Dtos;
using Application.Interfaces;
using Dapper;
using Domain.Entities;
using Domain.Extensions;
using Newtonsoft.Json;
using System.Data;
using System.Text.RegularExpressions;

namespace Infrastructure.Repository
{
    public class OperationsRepository : IOperationsRepository
    {
        private readonly IDbConnection _dbConnection;

        public OperationsRepository(IDbConnection dbConnection)
        {
            _dbConnection = dbConnection ?? throw new ArgumentNullException(nameof(dbConnection));
        }

        public async Task<object> ToggleHousekeepingTaskAsync(string taskId, CancellationToken cancellationToken)
        {
            var task = await _dbConnection.QueryFirstOrDefaultAsync<HousekeepingTask>(
                new CommandDefinition(
                    Constants.Constants.Operations.ToggleHousekeepingTask,
                    new { TaskId = taskId },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { task };
        }

        public async Task<object> CreateHousekeepingTaskAsync(
            CreateHousekeepingTaskRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@Zone", request.Zone);
            parameters.Add("@Task", request.Task);
            parameters.Add("@AssignedTo", string.IsNullOrWhiteSpace(request.AssignedTo) ? "Ramesh Kumar" : request.AssignedTo);
            parameters.Add("@ShiftSlot", string.IsNullOrWhiteSpace(request.ShiftSlot) ? "Now" : request.ShiftSlot);
            parameters.Add("@Priority", string.IsNullOrWhiteSpace(request.Priority) ? "High" : request.Priority);

            var task = await _dbConnection.QueryFirstOrDefaultAsync<HousekeepingTask>(
                new CommandDefinition(
                    Constants.Constants.Operations.CreateHousekeepingTask,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { task };
        }

        public async Task<object> ReportMaintenanceIssueAsync(
            ReportMaintenanceIssueRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@Zone", string.IsNullOrWhiteSpace(request.Zone) ? "Main Floor" : request.Zone);
            parameters.Add("@Equipment", request.Equipment);
            parameters.Add("@Description", request.Description);
            parameters.Add("@Severity", string.IsNullOrWhiteSpace(request.Severity) ? "High" : request.Severity);
            parameters.Add("@ReportedBy", string.IsNullOrWhiteSpace(request.ReportedBy) ? "Ramesh Kumar" : request.ReportedBy);
            parameters.Add("@EstimatedCost", request.EstimatedCost ?? 1500);

            var issue = await _dbConnection.QueryFirstOrDefaultAsync<MaintenanceIssue>(
                new CommandDefinition(
                    Constants.Constants.Operations.ReportMaintenanceIssue,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { issue };
        }

        public async Task<object> UpdateMaintenanceStatusAsync(
            string issueId,
            string status,
            CancellationToken cancellationToken)
        {
            var issue = await _dbConnection.QueryFirstOrDefaultAsync<MaintenanceIssue>(
                new CommandDefinition(
                    Constants.Constants.Operations.UpdateMaintenanceStatus,
                    new { IssueId = issueId, Status = status },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { issue };
        }

        public async Task<object> RequestMaterialRequirementAsync(
            MaterialRequirementRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@ItemName", request.ItemName.Trim());
            parameters.Add("@Category", string.IsNullOrWhiteSpace(request.Category) ? "Sanitization" : request.Category);
            parameters.Add("@Quantity", request.Quantity.Trim());
            parameters.Add("@Urgency", string.IsNullOrWhiteSpace(request.Urgency) ? "Normal" : request.Urgency);
            parameters.Add("@Notes", request.Notes ?? string.Empty);
            parameters.Add("@RequestedBy", string.IsNullOrWhiteSpace(request.RequestedBy) ? "Housekeeping Staff" : request.RequestedBy);

            var requirement = await _dbConnection.QueryFirstOrDefaultAsync<MaterialRequirement>(
                new CommandDefinition(
                    Constants.Constants.Operations.RequestMaterialRequirement,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { requirement };
        }

        public async Task<object> UpdateMaterialRequirementStatusAsync(
            string requirementId,
            string status,
            CancellationToken cancellationToken)
        {
            var requirement = await _dbConnection.QueryFirstOrDefaultAsync<MaterialRequirement>(
                new CommandDefinition(
                    Constants.Constants.Operations.UpdateMaterialRequirementStatus,
                    new { RequirementId = requirementId, Status = status },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { requirement };
        }

        public async Task<object> CreateNotificationAsync(
            CreateNotificationRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@Title", request.Title);
            parameters.Add("@Message", request.Message);
            parameters.Add("@Severity", string.IsNullOrWhiteSpace(request.Severity) ? "info" : request.Severity);
            parameters.Add("@Audience", string.IsNullOrWhiteSpace(request.Audience) ? "all" : request.Audience);

            var notification = await _dbConnection.QueryFirstOrDefaultAsync<NotificationItem>(
                new CommandDefinition(
                    Constants.Constants.Operations.CreateNotification,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { notification };
        }

        public async Task<object> MarkNotificationsReadAsync(
            string? notificationId,
            CancellationToken cancellationToken)
        {
            await _dbConnection.ExecuteAsync(
                new CommandDefinition(
                    Constants.Constants.Operations.MarkNotificationsRead,
                    new { NotificationId = notificationId },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { ok = true };
        }

        public async Task<object> SavePlanAsync(
            SavePlanRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var slug = Regex.Replace(request.Name.Trim().ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
            var cleanId = !string.IsNullOrWhiteSpace(request.Id)
                ? request.Id.Trim()
                : $"{slug}-{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds().ToString()[^4..]}";

            var featuresList = ExtractFeatures(request.Features);
            if (featuresList.Count == 0)
            {
                featuresList.Add("Gym Floor & Digital Pass");
            }

            var parameters = new DynamicParameters();
            parameters.Add("@PlanId", cleanId);
            parameters.Add("@Name", request.Name.Trim());
            parameters.Add("@DurationDays", request.DurationDays);
            parameters.Add("@Price", request.Price);
            parameters.Add("@Badge", !string.IsNullOrWhiteSpace(request.Badge)
                ? request.Badge.Trim()
                : (request.IsRecommended ? "Most Recommended" : "Standard"));
            parameters.Add("@Description", !string.IsNullOrWhiteSpace(request.Description)
                ? request.Description.Trim()
                : "Full gym access & digital pass.");
            parameters.Add("@FeaturesJson", JsonConvert.SerializeObject(featuresList));
            parameters.Add("@IsRecommended", request.IsRecommended);
            parameters.Add("@Actor", actor.NormalizeActor("ADMIN-01"));

            var plan = await _dbConnection.QueryFirstOrDefaultAsync<Plan>(
                new CommandDefinition(
                    Constants.Constants.Operations.SavePlan,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Failed to save plan.");

            return new { plan = DtoMapper.MapPlan(plan) };
        }

        public async Task<object> DeletePlanAsync(
            string planId,
            string actor,
            CancellationToken cancellationToken)
        {
            await _dbConnection.ExecuteAsync(
                new CommandDefinition(
                    Constants.Constants.Operations.DeletePlan,
                    new { PlanId = planId, Actor = actor.NormalizeActor("ADMIN-01") },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { deletedId = planId };
        }

        public async Task<object> UpdateGeofenceSettingsAsync(
            UpdateGeofenceRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@Lat", request.Lat);
            parameters.Add("@Lng", request.Lng);
            parameters.Add("@GeofenceRadiusMeters", request.GeofenceRadiusMeters);
            parameters.Add("@Actor", actor.NormalizeActor("ADMIN-01"));

            var gymInfo = await _dbConnection.QueryFirstOrDefaultAsync<GymInfo>(
                new CommandDefinition(
                    Constants.Constants.Operations.UpdateGeofenceSettings,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Failed to update geofence settings.");

            return new
            {
                gymInfo = new
                {
                    coords = new CoordsResponse { Lat = gymInfo.Lat, Lng = gymInfo.Lng },
                    geofenceRadiusMeters = gymInfo.GeofenceRadiusMeters
                }
            };
        }

        public async Task<object> RaiseItSupportTicketAsync(
            RaiseItTicketRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var raisedById = string.IsNullOrWhiteSpace(request.RaisedById) ? "ADMIN-01" : request.RaisedById;
            var raisedByName = string.IsNullOrWhiteSpace(request.RaisedByName) ? "Staff" : request.RaisedByName;

            var parameters = new DynamicParameters();
            parameters.Add("@Title", request.Title.Trim());
            parameters.Add("@Category", string.IsNullOrWhiteSpace(request.Category) ? "UI / Bug Report" : request.Category);
            parameters.Add("@Priority", string.IsNullOrWhiteSpace(request.Priority) ? "High" : request.Priority);
            parameters.Add("@Description", request.Description.Trim());
            parameters.Add("@RaisedById", raisedById);
            parameters.Add("@RaisedByName", raisedByName);
            parameters.Add("@RaisedByRole", string.IsNullOrWhiteSpace(request.RaisedByRole) ? "admin" : request.RaisedByRole);
            parameters.Add("@Actor", actor.NormalizeActor($"{raisedById} ({raisedByName})"));

            var ticket = await _dbConnection.QueryFirstOrDefaultAsync<ItSupportTicket>(
                new CommandDefinition(
                    Constants.Constants.Operations.RaiseItSupportTicket,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Failed to raise IT ticket.");

            return new
            {
                ticket = new ItSupportTicketResponse
                {
                    Id = ticket.Id,
                    Title = ticket.Title,
                    Category = ticket.Category,
                    Priority = ticket.Priority,
                    Description = ticket.Description,
                    RaisedById = ticket.RaisedById,
                    RaisedByName = ticket.RaisedByName,
                    RaisedByRole = ticket.RaisedByRole,
                    AssignedVendor = ticket.AssignedVendor,
                    Status = ticket.Status,
                    ResolutionNote = ticket.ResolutionNote ?? string.Empty,
                    CreatedAt = ticket.CreatedAt.ToString("O")
                }
            };
        }

        public async Task<object> UpdateItSupportTicketAsync(
            string ticketId,
            UpdateItTicketRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@TicketId", ticketId);
            parameters.Add("@Status", request.Status);
            parameters.Add("@ResolutionNote", request.ResolutionNote);
            parameters.Add("@Actor", actor.NormalizeActor("ADMIN-01"));

            var ticket = await _dbConnection.QueryFirstOrDefaultAsync<ItSupportTicket>(
                new CommandDefinition(
                    Constants.Constants.Operations.UpdateItSupportTicket,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"IT ticket '{ticketId}' not found.");

            return new
            {
                ticket = new
                {
                    id = ticket.Id,
                    status = ticket.Status,
                    resolutionNote = ticket.ResolutionNote ?? string.Empty
                }
            };
        }

        public async Task<object> RestoreSoftDeletedRecordAsync(
            string entityType,
            string recordId,
            string actor,
            CancellationToken cancellationToken)
        {
            var row = await _dbConnection.QueryFirstOrDefaultAsync<dynamic>(
                new CommandDefinition(
                    Constants.Constants.Operations.RestoreSoftDeletedRecord,
                    new
                    {
                        EntityType = entityType,
                        RecordId = recordId,
                        Actor = actor.NormalizeActor("ADMIN-01")
                    },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new
            {
                entityType = (string)(row?.EntityType ?? entityType),
                recordId = (string)(row?.RecordId ?? recordId),
                restoredBy = (string)(row?.RestoredBy ?? actor)
            };
        }

        private static List<string> ExtractFeatures(object? features)
        {
            if (features == null)
            {
                return new List<string>();
            }

            if (features is Newtonsoft.Json.Linq.JArray jArray)
            {
                return jArray
                    .Select(x => x.ToString().Trim())
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                    .ToList();
            }

            if (features is IEnumerable<string> enumerable)
            {
                return enumerable
                    .Select(x => x.Trim())
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                    .ToList();
            }

            return features.ToString()!
                .Split('\n', StringSplitOptions.RemoveEmptyEntries)
                .Select(s => s.Trim())
                .Where(s => !string.IsNullOrWhiteSpace(s))
                .ToList();
        }
    }
}
