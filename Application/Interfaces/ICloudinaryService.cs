namespace Application.Interfaces
{
    public interface ICloudinaryService
    {
        Task<string> UploadMediaAsync(
            Stream fileStream,
            string fileName,
            string folder,
            string publicId,
            CancellationToken cancellationToken);
    }
}
