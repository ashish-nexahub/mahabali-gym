using Application.Dtos;
using CloudinaryDotNet;
using Infrastructure.Extensions;
using Infrastructure.Jobs;
using Infrastructure.Persistence;
using Infrastructure.Services;
using MainLayer.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Any;
using Microsoft.OpenApi.Models;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using Quartz;
using Quartz.Impl.Matchers;
using QuestPDF.Infrastructure;
using Serilog;
using System.Data;
using System.Globalization;
using System.Text;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// -------------------- Configuration --------------------
builder.Configuration
    .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
    .AddJsonFile($"appsettings.{builder.Environment.EnvironmentName}.json", optional: true, reloadOnChange: true)
    .AddEnvironmentVariables();

// -------------------- Global Culture --------------------
CultureInfo.DefaultThreadCurrentCulture = CultureInfo.InvariantCulture;
CultureInfo.DefaultThreadCurrentUICulture = CultureInfo.InvariantCulture;

// -------------------- Core Services --------------------
builder.Services.AddControllers()
    .AddNewtonsoftJson(options =>
    {
        options.SerializerSettings.ReferenceLoopHandling = ReferenceLoopHandling.Ignore;
        options.SerializerSettings.ContractResolver = new CamelCasePropertyNamesContractResolver();
    });

builder.Services.AddEndpointsApiExplorer();
QuestPDF.Settings.License = LicenseType.Community;

// -------------------- Swagger --------------------
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Mahabali Gym Clean Architecture API",
        Version = "v1",
        Description = "ASP.NET Core 9.0 + MediatR CQRS + Dapper + SQL Server Stored Procedures"
    });

    options.AddSecurityDefinition("ApiBearerAuth", new OpenApiSecurityScheme
    {
        In = ParameterLocation.Header,
        Description = "Please enter JWT token",
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        BearerFormat = "JWT",
        Scheme = "Bearer"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "ApiBearerAuth"
                }
            },
            Array.Empty<string>()
        }
    });

    options.MapType<TimeOnly>(() => new OpenApiSchema
    {
        Type = "string",
        Format = "time",
        Example = new OpenApiString("08:00:00")
    });

    options.MapType<TimeOnly?>(() => new OpenApiSchema
    {
        Type = "string",
        Format = "time",
        Example = new OpenApiString("17:00:00")
    });
});

// -------------------- Rate Limiting --------------------
builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
    {
        var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return RateLimitPartition.GetFixedWindowLimiter(ip, _ =>
            new FixedWindowRateLimiterOptions
            {
                PermitLimit = 200,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst
            });
    });

    options.AddFixedWindowLimiter("strict", opt =>
    {
        opt.PermitLimit = 30;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueLimit = 0;
    });

    options.AddSlidingWindowLimiter("normal", opt =>
    {
        opt.PermitLimit = 200;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.SegmentsPerWindow = 6;
        opt.QueueLimit = 0;
    });

    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
});

// -------------------- Cloudinary & Mail --------------------
builder.Services.Configure<CloudinarySettings>(
    builder.Configuration.GetSection("CloudinarySettings"));
builder.Services.Configure<MailSettings>(
    builder.Configuration.GetSection("Mail"));

builder.Services.AddSingleton(provider =>
{
    var config = provider.GetRequiredService<IOptions<CloudinarySettings>>().Value;
    var cloud = string.IsNullOrWhiteSpace(config.CloudName) ? "demo" : config.CloudName;
    var apiKey = string.IsNullOrWhiteSpace(config.ApiKey) ? "demo" : config.ApiKey;
    var apiSecret = string.IsNullOrWhiteSpace(config.ApiSecret) ? "demo" : config.ApiSecret;
    return new Cloudinary(new Account(cloud, apiKey, apiSecret));
});

// -------------------- Logging --------------------
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .CreateLogger();

builder.Host.UseSerilog();

// -------------------- Database --------------------
var connectionString = builder.Configuration.GetConnectionString("Database")
    ?? throw new InvalidOperationException("Database connection string is missing.");
builder.Services.AddScoped<IDbConnection>(_ => new SqlConnection(connectionString));
builder.Services.AddScoped<DatabaseHealthService>();

// -------------------- Application, MediatR & Mapster --------------------
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(Program).Assembly));
builder.Services.AddApplicationServices();
builder.Services.AddMappings();

// -------------------- Quartz --------------------
builder.Services.AddQuartz(q =>
{
    q.SchedulerName = "MahabaliGym_Scheduler";
    q.SchedulerId = "AUTO";
    q.SetProperty("quartz.serializer.type", "json");
    q.UsePersistentStore(store =>
    {
        store.UseSqlServer(sql =>
        {
            sql.ConnectionString = connectionString;
            sql.TablePrefix = "QRTZ_";
        });
        store.UseClustering();
        store.UseNewtonsoftJsonSerializer();
    });
});

builder.Services.AddQuartzHostedService(opt => { opt.WaitForJobsToComplete = true; });
builder.Services.AddHostedService<QuartzJobBootstrapper>();
builder.Services.AddScoped<IDynamicJobSchedulerService, DynamicJobSchedulerService>();

// -------------------- Health Checks --------------------
builder.Services.AddHealthChecks();

// -------------------- JWT Authentication --------------------
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var config = builder.Configuration;
        var jwtKey = JwtTokenService.ResolveSigningKey(config["JwtSettings:Key"]);

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = config["JwtSettings:Issuer"],
            ValidAudience = config["JwtSettings:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// -------------------- CORS --------------------
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(
                "http://localhost:4000",
                "https://localhost:44374",
                "https://localhost:7127",
                "http://localhost:5173",
                "https://localhost:5173",
                "http://localhost:3001")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// -------------------- Build App --------------------
var app = builder.Build();
Console.WriteLine(app.Environment.IsDevelopment() ? "--> Development" : "--> Production");

// -------------------- Middleware Pipeline --------------------
app.UseMiddleware<ExceptionHandlingMiddleware>();

var distPath = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "..", "dist"));
if (Directory.Exists(distPath))
{
    var distProvider = new PhysicalFileProvider(distPath);
    app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = distProvider });
    app.UseStaticFiles(new StaticFileOptions { FileProvider = distProvider });
}

var companyImagesPath = Path.Combine(app.Environment.ContentRootPath, "CompanyImages");
Directory.CreateDirectory(companyImagesPath);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(companyImagesPath),
    RequestPath = "/uploads"
});

app.UseRouting();
app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

// -------------------- Swagger --------------------
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Mahabali Gym API v1");
});

// -------------------- Endpoints --------------------
app.MapControllers().RequireRateLimiting("normal");
app.MapGet("/keepalive", () => Results.Ok("OK")).DisableRateLimiting();
app.MapHealthChecks("/health").DisableRateLimiting();

app.MapGet("/api/health/db", async (DatabaseHealthService healthService, CancellationToken ct) =>
{
    var ok = await healthService.CheckConnectionAsync(ct);
    return ok ? Results.Ok(new { status = "Healthy", database = "MahabaliGymDB" }) : Results.StatusCode(503);
}).DisableRateLimiting();

app.MapGet("/api/quartz/status", async (ISchedulerFactory schedulerFactory) =>
{
    var scheduler = await schedulerFactory.GetScheduler();
    var jobs = await scheduler.GetJobKeys(GroupMatcher<JobKey>.AnyGroup());
    var triggers = await scheduler.GetTriggerKeys(GroupMatcher<TriggerKey>.AnyGroup());

    return Results.Ok(new
    {
        IsStarted = scheduler.IsStarted,
        IsShutdown = scheduler.IsShutdown,
        InStandbyMode = scheduler.InStandbyMode,
        SchedulerName = scheduler.SchedulerName,
        JobCount = jobs.Count,
        TriggerCount = triggers.Count
    });
}).DisableRateLimiting();

if (Directory.Exists(distPath))
{
    app.MapFallbackToFile("index.html", new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(distPath)
    });
}

// -------------------- Run --------------------
app.Run();
