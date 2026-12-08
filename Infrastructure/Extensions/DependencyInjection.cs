using Application.Features.Gym.Query;
using Application.Interfaces;
using Application.Services;
using Application.Validators;
using FluentValidation;
using Infrastructure.Repository;
using Infrastructure.Services;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Extensions
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            services.AddMemoryCache();

            // Repositories
            services.AddScoped<IAuthRepository, AuthRepository>();
            services.AddScoped<IGymReadRepository, GymReadRepository>();
            services.AddScoped<IMemberRepository, MemberRepository>();
            services.AddScoped<IStaffRepository, StaffRepository>();
            services.AddScoped<IFinanceRepository, FinanceRepository>();
            services.AddScoped<IOperationsRepository, OperationsRepository>();

            // Application & Infrastructure Services
            services.AddScoped<IChatIntentService, ChatIntentService>();
            services.AddScoped<IJwtTokenService, JwtTokenService>();
            services.AddScoped<ICloudinaryService, CloudinaryService>();
            services.AddScoped<IEmailService, EmailService>();
            services.AddScoped<IReportExportService, ReportExportService>();

            // MediatR CQRS + FluentValidation Pipeline
            services.AddMediatR(cfg =>
            {
                cfg.RegisterServicesFromAssembly(typeof(GetFullGymStateQueryHandler).Assembly);
            });

            services.AddValidatorsFromAssembly(typeof(AuthLoginValidator).Assembly);
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

            return services;
        }
    }
}
