using Application.Interfaces;
using MediatR;

namespace Application.Features.Members.Command
{
    public record ToggleMemberCheckinCommand(string MemberId) : IRequest<object>;

    public class ToggleMemberCheckinCommandHandler : IRequestHandler<ToggleMemberCheckinCommand, object>
    {
        private readonly IMemberRepository _memberRepository;

        public ToggleMemberCheckinCommandHandler(IMemberRepository memberRepository)
        {
            _memberRepository = memberRepository
                ?? throw new ArgumentNullException(nameof(memberRepository));
        }

        public async Task<object> Handle(
            ToggleMemberCheckinCommand request,
            CancellationToken cancellationToken)
        {
            return await _memberRepository.ToggleCheckinAsync(
                request.MemberId,
                cancellationToken);
        }
    }
}
