using Application.Dtos;
using Application.Interfaces;
using Dapper;
using Domain.Extensions;
using Microsoft.Extensions.Logging;
using System.Data;

namespace Infrastructure.Repository
{
    public class AuthRepository : IAuthRepository
    {
        private readonly IDbConnection _dbConnection;
        private readonly ILogger<AuthRepository> _logger;

        public AuthRepository(
            IDbConnection dbConnection,
            ILogger<AuthRepository> logger)
        {
            _dbConnection = dbConnection ?? throw new ArgumentNullException(nameof(dbConnection));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<AuthSessionResponse?> AuthenticateUserAsync(
            string userId,
            string password,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@UserId", userId.Trim());
            parameters.Add("@PasswordHash", password.ToSha256Hex());

            var row = await _dbConnection.QueryFirstOrDefaultAsync<dynamic>(
                new CommandDefinition(
                    Constants.Constants.Auth.AuthenticateUser,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            if (row == null)
            {
                return null;
            }

            return new AuthSessionResponse
            {
                UserId = row.UserId,
                Role = row.Role,
                Name = row.FullName,
                Email = row.Email,
                Phone = row.Phone
            };
        }

        public async Task<ForgotPasswordResponse?> ResetUserPasswordAsync(
            string userId,
            string phoneOrEmail,
            string newPassword,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@UserId", userId.Trim());
            parameters.Add("@PhoneOrEmail", phoneOrEmail.Trim());
            parameters.Add("@NewPasswordHash", newPassword.ToSha256Hex());

            var row = await _dbConnection.QueryFirstOrDefaultAsync<dynamic>(
                new CommandDefinition(
                    Constants.Constants.Auth.ResetUserPassword,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            if (row == null)
            {
                return null;
            }

            _logger.LogInformation("Password reset completed for {UserId}", (string)row.UserId);

            return new ForgotPasswordResponse
            {
                UserId = row.UserId,
                Role = row.Role,
                Name = row.FullName
            };
        }

        public async Task<string> GetUsernameByIdAsync(
            string userId,
            CancellationToken cancellationToken)
        {
            var name = await _dbConnection.QueryFirstOrDefaultAsync<string>(
                new CommandDefinition(
                    Constants.Constants.Auth.GetUsernameById,
                    new { UserId = userId },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return name ?? userId;
        }
    }
}
