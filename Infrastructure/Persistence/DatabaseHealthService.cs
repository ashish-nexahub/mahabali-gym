using Dapper;
using Microsoft.Extensions.Logging;
using System.Data;

namespace Infrastructure.Persistence
{
    public class DatabaseHealthService
    {
        private readonly IDbConnection _dbConnection;
        private readonly ILogger<DatabaseHealthService> _logger;

        public DatabaseHealthService(
            IDbConnection dbConnection,
            ILogger<DatabaseHealthService> logger)
        {
            _dbConnection = dbConnection
                ?? throw new ArgumentNullException(nameof(dbConnection));
            _logger = logger
                ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<bool> CheckConnectionAsync(CancellationToken cancellationToken = default)
        {
            try
            {
                var result = await _dbConnection.ExecuteScalarAsync<int>(
                    new CommandDefinition("SELECT 1", cancellationToken: cancellationToken));
                return result == 1;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "SQL Server health check failed.");
                return false;
            }
        }
    }
}
