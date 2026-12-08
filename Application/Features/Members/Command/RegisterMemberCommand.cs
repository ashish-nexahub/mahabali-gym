using Application.Dtos;
using Application.Interfaces;
using MediatR;

namespace Application.Features.Members.Command
{
    public record RegisterMemberCommand(
        MemberRequest Request,
        string Actor) : IRequest<RegisterMemberResponse>;

    public class RegisterMemberCommandHandler
        : IRequestHandler<RegisterMemberCommand, RegisterMemberResponse>
    {
        private readonly IMemberRepository _memberRepository;
        private readonly IJwtTokenService _jwtTokenService;

        public RegisterMemberCommandHandler(
            IMemberRepository memberRepository,
            IJwtTokenService jwtTokenService)
        {
            _memberRepository = memberRepository
                ?? throw new ArgumentNullException(nameof(memberRepository));
            _jwtTokenService = jwtTokenService
                ?? throw new ArgumentNullException(nameof(jwtTokenService));
        }

        public async Task<RegisterMemberResponse> Handle(
            RegisterMemberCommand request,
            CancellationToken cancellationToken)
        {
            var result = await _memberRepository.RegisterMemberAsync(
                request.Request,
                request.Actor,
                cancellationToken);

            var (token, expiresAtUtc) = _jwtTokenService.GenerateToken(result.Credentials);
            result.Credentials.Token = token;
            result.Credentials.ExpiresAtUtc = expiresAtUtc;
            return result;
        }
    }
}
