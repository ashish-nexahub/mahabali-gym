using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Query
{
    public record GetAdminLiveMovementQuery : IRequest<AdminLiveMovementResponse>;

    public class GetAdminLiveMovementQueryHandler
        : IRequestHandler<GetAdminLiveMovementQuery, AdminLiveMovementResponse>
    {
        private readonly IGymReadRepository _gymReadRepository;

        public GetAdminLiveMovementQueryHandler(IGymReadRepository gymReadRepository)
        {
            _gymReadRepository = gymReadRepository
                ?? throw new ArgumentNullException(nameof(gymReadRepository));
        }

        public async Task<AdminLiveMovementResponse> Handle(
            GetAdminLiveMovementQuery request,
            CancellationToken cancellationToken)
        {
            return await _gymReadRepository.GetAdminLiveMovementAsync(cancellationToken);
        }
    }
}
