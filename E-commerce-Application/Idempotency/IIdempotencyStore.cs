namespace E_commerce_Application.Idempotency
{
    /// <summary>Stored outcome of a request that carried an Idempotency-Key.</summary>
    public sealed record IdempotencyRecord(
        string Scope,
        string Key,
        string RequestHash,
        int? StatusCode,
        string? ResponseBody,
        DateTime CreatedAt,
        DateTime? CompletedAt);

    /// <summary>
    /// Persistence boundary for idempotent requests. The API filter depends on this, not on
    /// EF Core, so the storage (Postgres today) stays an Infrastructure detail.
    /// </summary>
    public interface IIdempotencyStore
    {
        Task<IdempotencyRecord?> GetAsync(string scope, string key, CancellationToken cancellationToken = default);

        /// <summary>
        /// Atomically claims the key. Returns false when another request already holds it.
        /// </summary>
        Task<bool> TryReserveAsync(string scope, string key, string requestHash, TimeSpan retention, CancellationToken cancellationToken = default);

        Task CompleteAsync(string scope, string key, int statusCode, string? responseBody, CancellationToken cancellationToken = default);

        /// <summary>Drops the claim so the caller can retry with the same key.</summary>
        Task ReleaseAsync(string scope, string key, CancellationToken cancellationToken = default);
    }
}
