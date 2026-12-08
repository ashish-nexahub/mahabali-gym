using Application.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Quartz;

namespace Infrastructure.Jobs
{
    [DisallowConcurrentExecution]
    public class DailyAttendanceSummaryJob : IJob
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<DailyAttendanceSummaryJob> _logger;

        public DailyAttendanceSummaryJob(
            IServiceProvider serviceProvider,
            ILogger<DailyAttendanceSummaryJob> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        public async Task Execute(IJobExecutionContext context)
        {
            using var scope = _serviceProvider.CreateScope();
            var gymRead = scope.ServiceProvider.GetRequiredService<IGymReadRepository>();
            var movement = await gymRead.GetAdminLiveMovementAsync(context.CancellationToken);

            _logger.LogInformation(
                "Quartz DailyAttendanceSummaryJob executed at {UtcNow}: TodayRevenue={Revenue}, MembersInNow={MembersIn}, StaffOnDuty={StaffOnDuty}",
                DateTime.UtcNow,
                movement.TodaysRevenue,
                movement.MembersInNow.Count,
                movement.StaffOnDuty.Count);
        }
    }

    public interface IDynamicJobSchedulerService
    {
        Task ScheduleDailySummaryAsync(CancellationToken cancellationToken = default);
    }

    public class DynamicJobSchedulerService : IDynamicJobSchedulerService
    {
        private readonly ISchedulerFactory _schedulerFactory;

        public DynamicJobSchedulerService(ISchedulerFactory schedulerFactory)
        {
            _schedulerFactory = schedulerFactory;
        }

        public async Task ScheduleDailySummaryAsync(CancellationToken cancellationToken = default)
        {
            var scheduler = await _schedulerFactory.GetScheduler(cancellationToken);
            var jobKey = new JobKey("DailyAttendanceSummaryJob", "MahabaliOps");

            if (!await scheduler.CheckExists(jobKey, cancellationToken))
            {
                var job = JobBuilder.Create<DailyAttendanceSummaryJob>()
                    .WithIdentity(jobKey)
                    .StoreDurably()
                    .Build();

                var trigger = TriggerBuilder.Create()
                    .WithIdentity("DailyAttendanceSummaryTrigger", "MahabaliOps")
                    .WithCronSchedule("0 0/30 * * * ?")
                    .Build();

                await scheduler.ScheduleJob(job, trigger, cancellationToken);
            }
        }
    }

    public class QuartzJobBootstrapper : IHostedService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<QuartzJobBootstrapper> _logger;

        public QuartzJobBootstrapper(
            IServiceProvider serviceProvider,
            ILogger<QuartzJobBootstrapper> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        public async Task StartAsync(CancellationToken cancellationToken)
        {
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var schedulerService = scope.ServiceProvider.GetRequiredService<IDynamicJobSchedulerService>();
                await schedulerService.ScheduleDailySummaryAsync(cancellationToken);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Quartz job bootstrap deferred (check QRTZ_ tables if persistent store is enabled).");
            }
        }

        public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
    }
}
