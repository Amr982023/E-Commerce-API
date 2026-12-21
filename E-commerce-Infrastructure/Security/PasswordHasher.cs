using System.Security.Cryptography;
using E_commerce_Application.Interfaces.Security;

namespace E_commerce_Infrastructure.Security
{
    /// <summary>
    /// PBKDF2-HMAC-SHA256 password hashing. The iteration count is stored in the hash string
    /// ({iterations}.{salt}.{hash}), so raising it does not invalidate existing passwords: they
    /// keep verifying and are upgraded on the next successful login.
    /// </summary>
    public class PasswordHasher : IPasswordHasher
    {
        private const int SaltSize = 16;   // 128-bit
        private const int KeySize = 32;    // 256-bit

        /// <summary>OWASP recommendation for PBKDF2-HMAC-SHA256 (was 10,000).</summary>
        public const int DefaultIterations = 210_000;

        private const int MaxAcceptedIterations = 2_000_000;

        private static readonly HashAlgorithmName HashAlgorithm = HashAlgorithmName.SHA256;

        public string Hash(string password)
        {
            byte[] salt = RandomNumberGenerator.GetBytes(SaltSize);

            byte[] hash = Rfc2898DeriveBytes.Pbkdf2(
                password,
                salt,
                DefaultIterations,
                HashAlgorithm,
                KeySize);

            return $"{DefaultIterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
        }

        public bool Verify(string password, string passwordHash)
        {
            if (string.IsNullOrEmpty(passwordHash))
                return false;

            var parts = passwordHash.Split('.');
            if (parts.Length != 3)
                return false;

            if (!int.TryParse(parts[0], out var iterations) || iterations <= 0 || iterations > MaxAcceptedIterations)
                return false;

            try
            {
                byte[] salt = Convert.FromBase64String(parts[1]);
                byte[] expected = Convert.FromBase64String(parts[2]);

                byte[] actual = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithm, expected.Length);

                return CryptographicOperations.FixedTimeEquals(actual, expected);
            }
            catch (FormatException)
            {
                // Corrupt hash in the database: treat it as a failed login, not a crash.
                return false;
            }
        }

        public bool NeedsRehash(string passwordHash)
        {
            var parts = passwordHash?.Split('.');
            if (parts is null || parts.Length != 3 || !int.TryParse(parts[0], out var iterations))
                return true;

            return iterations < DefaultIterations;
        }
    }
}
