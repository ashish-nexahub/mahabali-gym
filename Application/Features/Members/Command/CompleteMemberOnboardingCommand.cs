using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Members.Command
{
    public record CompleteMemberOnboardingCommand(
        string MemberId,
        CompleteOnboardingRequest Request,
        string Actor) : IRequest<object>;

    public class CompleteMemberOnboardingCommandHandler
        : IRequestHandler<CompleteMemberOnboardingCommand, object>
    {
        private readonly IMemberRepository _memberRepository;

        public CompleteMemberOnboardingCommandHandler(IMemberRepository memberRepository)
        {
            _memberRepository = memberRepository
                ?? throw new ArgumentNullException(nameof(memberRepository));
        }

        public async Task<object> Handle(
            CompleteMemberOnboardingCommand request,
            CancellationToken cancellationToken)
        {
            return await _memberRepository.CompleteOnboardingAsync(
                request.MemberId,
                request.Request,
                request.Actor,
                cancellationToken);
        }
    }
}
