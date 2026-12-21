using E_commerce_Application.Idempotency;
using Microsoft.EntityFrameworkCore;

namespace E_commerce_Infrastructure.Idempotency
{
    /// <summary>
    /// Postgres-backed idempotency records. The claim is a single INSERT ... ON CONFLICT DO
    /// NOTHING, so two simultaneous requests with the same key cannot both proceed.
    /// </summary>
    public class IdempotencyStore : IIdempotencyStore
    {
        private readonly ApplicationDbContext _context;

        public IdempotencyStore(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IdempotencyRecord?> GetAsync(string scope, string key, CancellationToken cancellationToken = default)
        {
            var entry = await _context.IdempotencyEntries
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.Scope == scope && e.Key == key && e.ExpiresAt > DateTime.UtcNow, cancellationToken);

            return entry is null
                ? null
                : new IdempotencyRecord(entry.Scope, entry.Key, entry.RequestHash, entry.StatusCode, entry.ResponseBody, entry.CreatedAt, entry.CompletedAt);
        }

        public async Task<bool> TryReserveAsync(string scope, string key, string requestHash, TimeSpan retention, CancellationToken cancellationToken = default)
        {
            const string sql = """
                INSERT INTO "IdempotencyEntries" ("Scope", "Key", "RequestHash", "StatusCode", "ResponseBody", "CreatedAt", "CompletedAt", "ExpiresAt")
                VALUES ({0}, {1}, {2}, NULL, NULL, {3}, NULL, {4})
                ON CONFLICT ("Scope", "Key") DO NOTHING
                """;

            var now = DateTime.UtcNow;
            var affected = await _context.Database.ExecuteSqlRawAsync(
                sql,
                new object[] { scope, key, requestHash, now, now.Add(retention) },
                cancellationToken);

            return affected > 0;
        }

        public async Task CompleteAsync(string scope, string key, int statusCode, string? responseBody, CancellationToken cancellationToken = default)
        {
            await _context.IdempotencyEntries
                .Where(e => e.Scope == scope && e.Key == key)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(e => e.StatusCode, statusCode)
                    .SetProperty(e => e.ResponseBody, responseBody)
                    .SetProperty(e => e.CompletedAt, DateTime.UtcNow), cancellationToken);
        }

        public async Task ReleaseAsync(string scope, string key, CancellationToken cancellationToken = default)
        {
            await _context.IdempotencyEntries
                .Where(e => e.Scope == scope && e.Key == key)
                .ExecuteDeleteAsync(cancellationToken);
        }
    }
}
