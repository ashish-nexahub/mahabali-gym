using Application.Dtos;

namespace Application.Interfaces
{
    public interface IOperationsRepository
    {
        Task<object> ToggleHousekeepingTaskAsync(string taskId, CancellationToken cancellationToken);

        Task<object> CreateHousekeepingTaskAsync(
            CreateHousekeepingTaskRequest request,
            CancellationToken cancellationToken);

        Task<object> ReportMaintenanceIssueAsync(
            ReportMaintenanceIssueRequest request,
            CancellationToken cancellationToken);

        Task<object> UpdateMaintenanceStatusAsync(
            string issueId,
            string status,
            CancellationToken cancellationToken);

        Task<object> RequestMaterialRequirementAsync(
            MaterialRequirementRequest request,
            CancellationToken cancellationToken);

        Task<object> UpdateMaterialRequirementStatusAsync(
            string requirementId,
            string status,
            CancellationToken cancellationToken);

        Task<object> CreateNotificationAsync(
            CreateNotificationRequest request,
            CancellationToken cancellationToken);

        Task<object> MarkNotificationsReadAsync(
            string? notificationId,
            CancellationToken cancellationToken);

        Task<object> SavePlanAsync(
            SavePlanRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> DeletePlanAsync(
            string planId,
            string actor,
            CancellationToken cancellationToken);

        Task<object> UpdateGeofenceSettingsAsync(
            UpdateGeofenceRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> RaiseItSupportTicketAsync(
            RaiseItTicketRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> UpdateItSupportTicketAsync(
            string ticketId,
            UpdateItTicketRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> RestoreSoftDeletedRecordAsync(
            string entityType,
            string recordId,
            string actor,
            CancellationToken cancellationToken);
    }
}
