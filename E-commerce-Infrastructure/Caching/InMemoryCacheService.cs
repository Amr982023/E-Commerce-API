using System.Collections.Concurrent;
using System.Text.Json;
using E_commerce_Application.Interfaces.Caching;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace E_commerce_Infrastructure.Caching
{
    /// <summary>
    /// Process-local fallback used when no Redis connection string is configured (local
    /// development, integration tests). Same contract as the Redis implementation.
    /// </summary>
    public class InMemoryCacheService : ICacheService
    {
        private readonly IMemoryCache _cache;
        private readonly CachingOptions _options;
        private readonly ConcurrentDictionary<string, byte> _keys = new();

        public InMemoryCacheService(IMemoryCache cache, IOptions<CachingOptions> options)
        {
            _cache = cache;
            _options = options.Value;
        }

        public Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default)
        {
            if (_cache.TryGetValue(key, out string? json) && json is not null)
                return Task.FromResult(JsonSerializer.Deserialize<T>(json, JsonOptions));

            return Task.FromResult<T?>(default);
        }

        public Task SetAsync<T>(string key, T value, TimeSpan? timeToLive = null, CancellationToken cancellationToken = default)
        {
            var ttl = timeToLive ?? TimeSpan.FromSeconds(Math.Max(1, _options.DefaultTtlSeconds));

            _cache.Set(key, JsonSerializer.Serialize(value, JsonOptions), ttl);
            _keys[key] = 1;

            return Task.CompletedTask;
        }

        public Task RemoveAsync(string key, CancellationToken cancellationToken = default)
        {
            _cache.Remove(key);
            _keys.TryRemove(key, out _);

            return Task.CompletedTask;
        }

        public Task RemoveByPrefixAsync(string prefix, CancellationToken cancellationToken = default)
        {
            foreach (var key in _keys.Keys.Where(k => k.StartsWith(prefix, StringComparison.Ordinal)).ToList())
            {
                _cache.Remove(key);
                _keys.TryRemove(key, out _);
            }

            return Task.CompletedTask;
        }

        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    }
}
