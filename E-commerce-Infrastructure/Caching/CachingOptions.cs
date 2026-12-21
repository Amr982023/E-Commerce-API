namespace E_commerce_Infrastructure.Caching
{
    public class CachingOptions
    {
        public const string SectionName = "Caching";

        /// <summary>Turn the cache off entirely (for example while debugging a read path).</summary>
        public bool Enabled { get; set; } = true;

        /// <summary>
        /// Redis connection string. Accepts the StackExchange format
        /// ("host:6379,password=...,ssl=true") or a URL ("rediss://default:pass@host:6379").
        /// Leave empty to use the in-process cache (local development and tests).
        /// </summary>
        public string? RedisConnectionString { get; set; }

        /// <summary>Lifetime of a cached entry when a caller does not specify one.</summary>
        public int DefaultTtlSeconds { get; set; } = 300;
    }
}
