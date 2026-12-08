using FluentValidation;
using Microsoft.Data.SqlClient;
using System.Net;

namespace MainLayer.Middleware
{
    public class ExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionHandlingMiddleware> _logger;

        public ExceptionHandlingMiddleware(
            RequestDelegate next,
            ILogger<ExceptionHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (ValidationException ex)
            {
                var firstError = ex.Errors.FirstOrDefault()?.ErrorMessage ?? "Validation failed.";
                _logger.LogWarning("Validation error on {Path}: {Message}", context.Request.Path, firstError);
                context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                await context.Response.WriteAsJsonAsync(new { error = firstError });
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning("Resource not found on {Path}: {Message}", context.Request.Path, ex.Message);
                context.Response.StatusCode = (int)HttpStatusCode.NotFound;
                await context.Response.WriteAsJsonAsync(new { error = ex.Message });
            }
            catch (ArgumentException ex)
            {
                _logger.LogWarning("Bad request on {Path}: {Message}", context.Request.Path, ex.Message);
                context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                await context.Response.WriteAsJsonAsync(new { error = ex.Message });
            }
            catch (SqlException ex)
            {
                _logger.LogWarning("SQL business rule / error on {Path}: {Message}", context.Request.Path, ex.Message);
                context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                await context.Response.WriteAsJsonAsync(new { error = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning("Operation error on {Path}: {Message}", context.Request.Path, ex.Message);
                context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
                await context.Response.WriteAsJsonAsync(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled exception on {Path}", context.Request.Path);
                context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
                await context.Response.WriteAsJsonAsync(new { error = "An internal server error occurred." });
            }
        }
    }
}
