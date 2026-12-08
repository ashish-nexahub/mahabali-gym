using Application.Dtos;

namespace Application.Interfaces
{
    public interface IGymReadRepository
    {
        Task<GymStateResponse> GetFullGymStateAsync(CancellationToken cancellationToken);
        Task<AdminLiveMovementResponse> GetAdminLiveMovementAsync(CancellationToken cancellationToken);
        Task<AuditTrailResponse> GetAuditTrailAsync(CancellationToken cancellationToken);
    }
}
