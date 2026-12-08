using Application.Dtos;
using Application.Interfaces;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Services
{
    public class CloudinaryService : ICloudinaryService
    {
        private readonly CloudinarySettings _settings;
        private readonly IHostEnvironment _env;
        private readonly ILogger<CloudinaryService> _logger;

        public CloudinaryService(
            IOptions<CloudinarySettings> settings,
            IHostEnvironment env,
            ILogger<CloudinaryService> logger)
        {
            _settings = settings.Value;
            _env = env;
            _logger = logger;
        }

        public async Task<string> UploadMediaAsync(
            Stream fileStream,
            string fileName,
            string folder,
            string publicId,
            CancellationToken cancellationToken)
        {
            var hasCredentials = !string.IsNullOrWhiteSpace(_settings.CloudName)
                && !string.IsNullOrWhiteSpace(_settings.ApiKey)
                && !string.IsNullOrWhiteSpace(_settings.ApiSecret)
                && !_settings.ApiKey.StartsWith("<REDACTED", StringComparison.OrdinalIgnoreCase);

            if (!hasCredentials)
            {
                var uploadsDir = Path.Combine(_env.ContentRootPath, "CompanyImages", folder);
                Directory.CreateDirectory(uploadsDir);
                var safeFileName = $"{publicId}_{Path.GetFileName(fileName)}";
                var localPath = Path.Combine(uploadsDir, safeFileName);

                using var fs = File.Create(localPath);
                await fileStream.CopyToAsync(fs, cancellationToken);

                _logger.LogInformation(
                    "Cloudinary credentials not configured; saved media locally to {LocalPath}",
                    localPath);

                return $"/uploads/{folder}/{safeFileName}";
            }

            var account = new Account(_settings.CloudName, _settings.ApiKey, _settings.ApiSecret);
            var cloudinary = new Cloudinary(account);

            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(fileName, fileStream),
                Folder = folder,
                PublicId = publicId,
                Overwrite = true
            };

            var result = await cloudinary.UploadAsync(uploadParams, cancellationToken);
            if (result.Error != null)
            {
                throw new InvalidOperationException($"Cloudinary upload failed: {result.Error.Message}");
            }

            return result.SecureUrl.ToString();
        }
    }
}
