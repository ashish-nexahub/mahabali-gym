using Application.Dtos;
using Application.Features.Auth.Command;
using Application.Features.Auth.Query;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace MainLayer.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AuthController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [AllowAnonymous]
        [EnableRateLimiting("strict")]
        [HttpPost("login")]
        [HttpPost("/api/commands/auth/login")]
        public async Task<ActionResult<AuthResponse>> Login(
            [FromBody] AuthRequest request,
            CancellationToken cancellationToken)
        {
            var session = await _mediator.Send(
                new AuthenticateUserQuery(request.UserId, request.Password),
                cancellationToken);

            if (session == null)
            {
                return Unauthorized(new { error = "Invalid ID or Password. Please check your credentials." });
            }

            return Ok(new AuthResponse { Session = session });
        }

        [AllowAnonymous]
        [EnableRateLimiting("strict")]
        [HttpPost("forgot-password")]
        [HttpPost("/api/commands/auth/forgot-password")]
        public async Task<ActionResult<ForgotPasswordResponse>> ForgotPassword(
            [FromBody] ForgotPasswordRequest request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new ResetUserPasswordCommand(request.UserId, request.PhoneOrEmail, request.NewPassword),
                cancellationToken);

            if (result == null)
            {
                return BadRequest(new { error = "User ID or registered phone/email did not match our records." });
            }

            return Ok(result);
        }
    }
}
