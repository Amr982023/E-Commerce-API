using Microsoft.Extensions.Diagnostics.HealthChecks;
using StackExchange.Redis;

namespace E_commerce.api.HealthChecks
{
    /// <summary>
    /// Reports the cache state without failing readiness when Redis is absent (local runs use
    /// the in-memory cache). An unreachable Redis is reported as degraded: catalogue reads fall
    /// back to the database, so the API can still serve traffic.
    /// </summary>
    public class RedisHealthCheck : IHealthCheck
    {
        private readonly IConnectionMultiplexer? _redis;

        public RedisHealthCheck(IServiceProvider services)
        {
            _redis = services.GetService<IConnectionMultiplexer>();
        }

        public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default)
        {
            if (_redis is null)
                return HealthCheckResult.Healthy("Redis is not configured; using the in-process cache.");

            try
            {
                var latency = await _redis.GetDatabase().PingAsync();
                return HealthCheckResult.Healthy($"Redis responded in {latency.TotalMilliseconds:F0} ms.");
            }
            catch (Exception ex)
            {
                return HealthCheckResult.Degraded("Redis is unreachable; catalogue reads fall back to the database.", ex);
            }
        }
    }
}
