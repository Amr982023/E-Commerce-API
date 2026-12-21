using E_commerce_Application.Interfaces.Caching;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StackExchange.Redis;

namespace E_commerce_Infrastructure.Caching
{
    public static class CachingRegistration
    {
        /// <summary>
        /// Redis when a connection string is configured (Upstash in deployment), in-memory
        /// otherwise, so local development and tests need no external service.
        /// </summary>
        public static IServiceCollection AddCatalogueCaching(this IServiceCollection services, IConfiguration configuration)
        {
            var options = configuration.GetSection(CachingOptions.SectionName).Get<CachingOptions>() ?? new CachingOptions();
            services.Configure<CachingOptions>(configuration.GetSection(CachingOptions.SectionName));

            var connectionString = options.RedisConnectionString;

            if (options.Enabled && !string.IsNullOrWhiteSpace(connectionString))
            {
                services.AddSingleton<IConnectionMultiplexer>(_ =>
                    ConnectionMultiplexer.Connect(ParseConnectionString(connectionString)));

                services.AddSingleton<ICacheService, RedisCacheService>();
            }
            else
            {
                services.AddMemoryCache();
                services.AddSingleton<ICacheService, InMemoryCacheService>();
            }

            return services;
        }

        /// <summary>
        /// Accepts both the StackExchange format and a redis:// / rediss:// URL, which is what
        /// managed providers hand out.
        /// </summary>
        internal static ConfigurationOptions ParseConnectionString(string connectionString)
        {
            if (!connectionString.StartsWith("redis://", StringComparison.OrdinalIgnoreCase) &&
                !connectionString.StartsWith("rediss://", StringComparison.OrdinalIgnoreCase))
            {
                return ConfigurationOptions.Parse(connectionString);
            }

            var uri = new Uri(connectionString);
            var configuration = new ConfigurationOptions
            {
                AbortOnConnectFail = false,
                Ssl = uri.Scheme.Equals("rediss", StringComparison.OrdinalIgnoreCase),
                ConnectTimeout = 5000,
                SyncTimeout = 5000
            };

            configuration.EndPoints.Add(uri.Host, uri.IsDefaultPort ? 6379 : uri.Port);

            if (!string.IsNullOrEmpty(uri.UserInfo))
            {
                var parts = uri.UserInfo.Split(':', 2);
                if (parts.Length == 2)
                    configuration.Password = Uri.UnescapeDataString(parts[1]);
                else if (!string.IsNullOrEmpty(parts[0]))
                    configuration.Password = Uri.UnescapeDataString(parts[0]);
            }

            return configuration;
        }
    }
}
