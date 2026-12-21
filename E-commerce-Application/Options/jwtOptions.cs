using System.Text;

namespace E_commerce_Application.Options
{
    public class JwtOptions
    {
        public const string SectionName = "Jwt";

        /// <summary>Minimum key length for HS256, in bytes.</summary>
        public const int MinimumSigningKeyBytes = 32;

        public string Issuer { get; set; } = string.Empty;
        public string Audience { get; set; } = string.Empty;
        public int Lifetime { get; set; }
        public string SigningKey { get; set; } = string.Empty;

        /// <summary>
        /// Fails fast at startup when the token settings are missing, instead of issuing
        /// tokens signed with an empty key.
        /// </summary>
        public void Validate()
        {
            if (string.IsNullOrWhiteSpace(Issuer))
                throw new InvalidOperationException(
                    "Jwt:Issuer is not configured. Set it in appsettings or user-secrets.");

            if (string.IsNullOrWhiteSpace(Audience))
                throw new InvalidOperationException(
                    "Jwt:Audience is not configured. Set it in appsettings or user-secrets.");

            if (Lifetime <= 0)
                throw new InvalidOperationException(
                    "Jwt:Lifetime must be a positive number of minutes.");

            if (string.IsNullOrWhiteSpace(SigningKey))
                throw new InvalidOperationException(
                    "Jwt:SigningKey is not configured. Generate one (for example with "
                    + "'openssl rand -base64 48') and store it with "
                    + "'dotnet user-secrets set \"Jwt:SigningKey\" \"<value>\"' for local development, "
                    + "or as the Jwt__SigningKey environment variable / secret store entry in production.");

            if (Encoding.UTF8.GetByteCount(SigningKey) < MinimumSigningKeyBytes)
                throw new InvalidOperationException(
                    $"Jwt:SigningKey must be at least {MinimumSigningKeyBytes} bytes for HS256. Generate a new one.");
        }
    }
}
