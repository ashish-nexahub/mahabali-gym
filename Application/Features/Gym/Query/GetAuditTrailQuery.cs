using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Gym.Query
{
    public record GetAuditTrailQuery : IRequest<AuditTrailResponse>;

    public class GetAuditTrailQueryHandler : IRequestHandler<GetAuditTrailQuery, AuditTrailResponse>
    {
        private readonly IGymReadRepository _gymReadRepository;

        public GetAuditTrailQueryHandler(IGymReadRepository gymReadRepository)
        {
            _gymReadRepository = gymReadRepository
                ?? throw new ArgumentNullException(nameof(gymReadRepository));
        }

        public async Task<AuditTrailResponse> Handle(
            GetAuditTrailQuery request,
            CancellationToken cancellationToken)
        {
            return await _gymReadRepository.GetAuditTrailAsync(cancellationToken);
        }
    }
}
