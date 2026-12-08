using Application.Dtos;
using Application.Interfaces;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Mail;

namespace Infrastructure.Services
{
    public class EmailService : IEmailService
    {
        private readonly MailSettings _mailSettings;
        private readonly ILogger<EmailService> _logger;

        public EmailService(
            IOptions<MailSettings> mailSettings,
            ILogger<EmailService> logger)
        {
            _mailSettings = mailSettings.Value;
            _logger = logger;
        }

        public async Task SendEmailAsync(
            string toEmail,
            string subject,
            string htmlBody,
            CancellationToken cancellationToken)
        {
            var hasCredentials = !string.IsNullOrWhiteSpace(_mailSettings.Mail)
                && !string.IsNullOrWhiteSpace(_mailSettings.Password)
                && !_mailSettings.Mail.StartsWith("<REDACTED", StringComparison.OrdinalIgnoreCase)
                && !_mailSettings.Password.StartsWith("<REDACTED", StringComparison.OrdinalIgnoreCase);

            if (!hasCredentials)
            {
                _logger.LogInformation(
                    "SMTP credentials not configured; skipped sending email to {ToEmail} with subject '{Subject}'",
                    toEmail,
                    subject);
                return;
            }

            using var message = new MailMessage
            {
                From = new MailAddress(_mailSettings.Mail, _mailSettings.DisplayName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };
            message.To.Add(toEmail);

            using var client = new SmtpClient(_mailSettings.Host, _mailSettings.Port)
            {
                Credentials = new NetworkCredential(_mailSettings.Mail, _mailSettings.Password),
                EnableSsl = true
            };

            await client.SendMailAsync(message, cancellationToken);
        }
    }
}
