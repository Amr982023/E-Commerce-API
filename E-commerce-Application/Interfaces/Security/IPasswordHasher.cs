namespace E_commerce_Application.Interfaces.Security
{
    public interface IPasswordHasher
    {
        string Hash(string password);

        bool Verify(string password, string passwordHash);

        /// <summary>
        /// True when the stored hash was produced with weaker parameters than the current
        /// policy, so it can be upgraded after a successful login.
        /// </summary>
        bool NeedsRehash(string passwordHash);
    }
}
