using Application.Interfaces;
using MediatR;

namespace Application.Features.Members.Command
{
    public record ToggleWorkoutBlockCommand(string MemberId, string Day) : IRequest<object>;

    public class ToggleWorkoutBlockCommandHandler : IRequestHandler<ToggleWorkoutBlockCommand, object>
    {
        private readonly IMemberRepository _memberRepository;

        public ToggleWorkoutBlockCommandHandler(IMemberRepository memberRepository)
        {
            _memberRepository = memberRepository
                ?? throw new ArgumentNullException(nameof(memberRepository));
        }

        public async Task<object> Handle(
            ToggleWorkoutBlockCommand request,
            CancellationToken cancellationToken)
        {
            return await _memberRepository.ToggleWorkoutBlockAsync(
                request.MemberId,
                request.Day,
                cancellationToken);
        }
    }
}
