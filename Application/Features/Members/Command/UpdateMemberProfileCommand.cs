using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Members.Command
{
    public record UpdateMemberProfileCommand(
        string MemberId,
        UpdateMemberProfileRequest Request,
        string Actor) : IRequest<object>;

    public class UpdateMemberProfileCommandHandler : IRequestHandler<UpdateMemberProfileCommand, object>
    {
        private readonly IMemberRepository _memberRepository;

        public UpdateMemberProfileCommandHandler(IMemberRepository memberRepository)
        {
            _memberRepository = memberRepository
                ?? throw new ArgumentNullException(nameof(memberRepository));
        }

        public async Task<object> Handle(
            UpdateMemberProfileCommand request,
            CancellationToken cancellationToken)
        {
            return await _memberRepository.UpdateMemberProfileAsync(
                request.MemberId,
                request.Request,
                request.Actor,
                cancellationToken);
        }
    }
}
