using Application.Dtos;
using Domain.Entities;
using Mapster;
using MapsterMapper;
using Microsoft.Extensions.DependencyInjection;
using Newtonsoft.Json;

namespace Infrastructure.Extensions
{
    public static class MappingConfig
    {
        public static IServiceCollection AddMappings(this IServiceCollection services)
        {
            var config = TypeAdapterConfig.GlobalSettings;

            config.NewConfig<GymInfo, GymInfoResponse>()
                .Map(dest => dest.Coords, src => new CoordsResponse { Lat = src.Lat, Lng = src.Lng });

            config.NewConfig<Plan, PlanResponse>()
                .Map(dest => dest.Features, src => DeserializeList(src.FeaturesJson));

            config.NewConfig<NotificationItem, NotificationResponse>()
                .Map(dest => dest.Read, src => src.IsRead);

            services.AddSingleton(config);
            services.AddScoped<IMapper, ServiceMapper>();

            return services;
        }

        private static List<string> DeserializeList(string? json)
        {
            if (string.IsNullOrWhiteSpace(json))
            {
                return new List<string>();
            }

            return JsonConvert.DeserializeObject<List<string>>(json) ?? new List<string>();
        }
    }
}
