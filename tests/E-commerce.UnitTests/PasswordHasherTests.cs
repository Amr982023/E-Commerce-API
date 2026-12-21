using E_commerce_Infrastructure.Security;
using Xunit;

namespace E_commerce_UnitTests
{
    public class PasswordHasherTests
    {
        private readonly PasswordHasher _hasher = new();

        [Fact]
        public void Hash_produces_a_salted_hash_with_the_current_iteration_count()
        {
            var hash = _hasher.Hash("Sup3r$ecret");

            var parts = hash.Split('.');
            Assert.Equal(3, parts.Length);
            Assert.Equal(PasswordHasher.DefaultIterations.ToString(), parts[0]);
        }

        [Fact]
        public void Same_password_hashes_differently_because_of_the_salt()
        {
            var first = _hasher.Hash("Sup3r$ecret");
            var second = _hasher.Hash("Sup3r$ecret");

            Assert.NotEqual(first, second);
        }

        [Fact]
        public void Verify_accepts_the_correct_password_and_rejects_another()
        {
            var hash = _hasher.Hash("Sup3r$ecret");

            Assert.True(_hasher.Verify("Sup3r$ecret", hash));
            Assert.False(_hasher.Verify("sup3r$ecret", hash));
            Assert.False(_hasher.Verify("", hash));
        }

        [Fact]
        public void Verify_still_accepts_a_hash_created_with_the_old_iteration_count()
        {
            var legacyHash = BuildHash("Legacy#1Pass", iterations: 10_000);

            Assert.True(_hasher.Verify("Legacy#1Pass", legacyHash));
        }

        [Theory]
        [InlineData("")]
        [InlineData("not-a-hash")]
        [InlineData("abc.def")]
        [InlineData("0.AAAA.BBBB")]
        [InlineData("999999999.AAAA.BBBB")]
        [InlineData("10000.###.BBB")]
        public void Verify_returns_false_for_a_malformed_hash_instead_of_throwing(string stored)
        {
            Assert.False(_hasher.Verify("anything", stored));
        }

        [Fact]
        public void NeedsRehash_flags_old_or_unreadable_hashes_only()
        {
            var current = _hasher.Hash("Sup3r$ecret");
            var legacy = BuildHash("Sup3r$ecret", iterations: 10_000);

            Assert.False(_hasher.NeedsRehash(current));
            Assert.True(_hasher.NeedsRehash(legacy));
            Assert.True(_hasher.NeedsRehash("garbage"));
        }

        private static string BuildHash(string password, int iterations)
        {
            var salt = System.Security.Cryptography.RandomNumberGenerator.GetBytes(16);
            var hash = System.Security.Cryptography.Rfc2898DeriveBytes.Pbkdf2(
                password,
                salt,
                iterations,
                System.Security.Cryptography.HashAlgorithmName.SHA256,
                32);

            return $"{iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
        }
    }
}
