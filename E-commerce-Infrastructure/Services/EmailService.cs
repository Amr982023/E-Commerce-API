using System.Net;
using System.Net.Mail;
using E_commerce_Application.Options;
using E_commerce_Core.Repository_Interfaces;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace E_commerce_Infrastructure.Services
{
    /// <summary>
    /// SMTP implementation of <see cref="IEmailService"/>. Credentials are read from
    /// <see cref="EmailOptions"/>; when the section is not configured the service logs and
    /// returns instead of throwing, so a missing mail server never breaks a business flow.
    /// </summary>
    public class EmailService : IEmailService
    {
        private readonly EmailOptions _options;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IOptions<EmailOptions> options, ILogger<EmailService> logger)
        {
            _options = options.Value;
            _logger = logger;
        }

        public async Task SendMessageAsync(string toEmail, string Message)
        {
            if (!_options.IsConfigured)
            {
                _logger.LogWarning(
                    "Email is not configured (missing Email:Host or Email:FromAddress); skipping message to {Recipient}.",
                    toEmail);
                return;
            }

            if (string.IsNullOrWhiteSpace(toEmail))
            {
                _logger.LogWarning("Skipping email send because the recipient address is empty.");
                return;
            }

            var fromAddress = new MailAddress(_options.FromAddress, _options.FromDisplayName);
            var toAddress = new MailAddress(toEmail);

            using var smtp = new SmtpClient
            {
                Host = _options.Host,
                Port = _options.Port,
                EnableSsl = _options.UseSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false,
                Timeout = Math.Clamp(_options.TimeoutSeconds, 1, 300) * 1000,
                Credentials = string.IsNullOrWhiteSpace(_options.UserName)
                    ? CredentialCache.DefaultNetworkCredentials
                    : new NetworkCredential(_options.UserName, _options.Password)
            };

            using var message = new MailMessage(fromAddress, toAddress)
            {
                Subject = "Message from E-Commerce",
                Body = Message
            };

            await smtp.SendMailAsync(message);
        }
    }
}
