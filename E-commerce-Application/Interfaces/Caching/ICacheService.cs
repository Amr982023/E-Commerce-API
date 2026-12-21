namespace E_commerce_Application.Interfaces.Caching
{
    /// <summary>
    /// Cache abstraction used by Application services. The implementation (Redis in
    /// deployment, in-memory locally) lives in Infrastructure, so business code never sees a
    /// Redis type. Reads and writes must never fail a request: a cache problem degrades to a
    /// database read.
    /// </summary>
    public interface ICacheService
    {
        Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default);

        Task SetAsync<T>(string key, T value, TimeSpan? timeToLive = null, CancellationToken cancellationToken = default);

        Task RemoveAsync(string key, CancellationToken cancellationToken = default);

        /// <summary>Removes every entry whose key starts with <paramref name="prefix"/>.</summary>
        Task RemoveByPrefixAsync(string prefix, CancellationToken cancellationToken = default);
    }
}
