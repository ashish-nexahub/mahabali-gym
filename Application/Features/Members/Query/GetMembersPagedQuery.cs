using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Members.Query
{
    public record GetMembersPagedQuery(PaginationParams PaginationParams) : IRequest<PagedResponse<MemberResponse>>;

    public class GetMembersPagedQueryHandler
        : IRequestHandler<GetMembersPagedQuery, PagedResponse<MemberResponse>>
    {
        private readonly IMemberRepository _memberRepository;

        public GetMembersPagedQueryHandler(IMemberRepository memberRepository)
        {
            _memberRepository = memberRepository
                ?? throw new ArgumentNullException(nameof(memberRepository));
        }

        public async Task<PagedResponse<MemberResponse>> Handle(
            GetMembersPagedQuery request,
            CancellationToken cancellationToken)
        {
            return await _memberRepository.GetMembersPagedAsync(
                request.PaginationParams,
                cancellationToken);
        }
    }
}
