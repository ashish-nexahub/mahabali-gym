using Application.Dtos;

namespace Application.Interfaces
{
    public interface IMemberRepository
    {
        Task<PagedResponse<MemberResponse>> GetMembersPagedAsync(
            PaginationParams paginationParams,
            CancellationToken cancellationToken);

        Task<RegisterMemberResponse> RegisterMemberAsync(
            MemberRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> CompleteOnboardingAsync(
            string memberId,
            CompleteOnboardingRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> ToggleCheckinAsync(string memberId, CancellationToken cancellationToken);

        Task<object> ToggleWorkoutBlockAsync(
            string memberId,
            string day,
            CancellationToken cancellationToken);

        Task<object> UpdateMemberProfileAsync(
            string memberId,
            UpdateMemberProfileRequest request,
            string actor,
            CancellationToken cancellationToken);
    }
}
