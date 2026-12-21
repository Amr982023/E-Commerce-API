using System.Text.Json;
using E_commerce_Application.Interfaces.Caching;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using StackExchange.Redis;

namespace E_commerce_Infrastructure.Caching
{
    /// <summary>
    /// Redis implementation of <see cref="ICacheService"/> (works with Upstash or any Redis).
    /// Every call is guarded: a cache outage logs a warning and returns a miss so the request
    /// still succeeds against the database.
    /// </summary>
    public class RedisCacheService : ICacheService
    {
        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

        private readonly IConnectionMultiplexer _redis;
        private readonly CachingOptions _options;
        private readonly ILogger<RedisCacheService> _logger;

        public RedisCacheService(IConnectionMultiplexer redis, IOptions<CachingOptions> options, ILogger<RedisCacheService> logger)
        {
            _redis = redis;
            _options = options.Value;
            _logger = logger;
        }

        private IDatabase Database => _redis.GetDatabase();

        public async Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default)
        {
            try
            {
                var value = await Database.StringGetAsync(key);
                return value.IsNullOrEmpty ? default : JsonSerializer.Deserialize<T>(value!, JsonOptions);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Cache read failed for {Key}; serving from the database.", key);
                return default;
            }
        }

        public async Task SetAsync<T>(string key, T value, TimeSpan? timeToLive = null, CancellationToken cancellationToken = default)
        {
            try
            {
                var ttl = timeToLive ?? TimeSpan.FromSeconds(Math.Max(1, _options.DefaultTtlSeconds));
                await Database.StringSetAsync(key, JsonSerializer.Serialize(value, JsonOptions), ttl);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Cache write failed for {Key}; the response is still valid.", key);
            }
        }

        public async Task RemoveAsync(string key, CancellationToken cancellationToken = default)
        {
            try
            {
                await Database.KeyDeleteAsync(key);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Cache invalidation failed for {Key}.", key);
            }
        }

        public async Task RemoveByPrefixAsync(string prefix, CancellationToken cancellationToken = default)
        {
            try
            {
                var pattern = $"{prefix}*";

                foreach (var endpoint in _redis.GetEndPoints())
                {
                    var server = _redis.GetServer(endpoint);
                    if (!server.IsConnected || server.IsReplica)
                        continue;

                    var keys = server.Keys(pattern: pattern, pageSize: 250).ToArray();
                    if (keys.Length > 0)
                        await Database.KeyDeleteAsync(keys);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Cache prefix invalidation failed for {Prefix}.", prefix);
            }
        }
    }
}
