using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Query
{
    public record GetFullGymStateQuery : IRequest<GymStateResponse>;

    public class GetFullGymStateQueryHandler : IRequestHandler<GetFullGymStateQuery, GymStateResponse>
    {
        private readonly IGymReadRepository _gymReadRepository;

        public GetFullGymStateQueryHandler(IGymReadRepository gymReadRepository)
        {
            _gymReadRepository = gymReadRepository
                ?? throw new ArgumentNullException(nameof(gymReadRepository));
        }

        public async Task<GymStateResponse> Handle(
            GetFullGymStateQuery request,
            CancellationToken cancellationToken)
        {
            return await _gymReadRepository.GetFullGymStateAsync(cancellationToken);
        }
    }
}
