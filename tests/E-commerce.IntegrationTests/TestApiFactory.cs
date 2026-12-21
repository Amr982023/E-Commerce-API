using E_commerce_Application.Interfaces.Payments;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace E_commerce_IntegrationTests
{
    /// <summary>
    /// Hosts the real API pipeline against a real PostgreSQL database.
    ///
    /// Point TEST_POSTGRES_CONNECTION at a disposable database before running the tests; the
    /// default matches the docker-compose file in the repository. The database must exist (the
    /// migrations run at startup, the schema does not have to).
    /// </summary>
    public class TestApiFactory : WebApplicationFactory<Program>
    {
        public static readonly string ConnectionString =
            Environment.GetEnvironmentVariable("TEST_POSTGRES_CONNECTION")
            ?? "Host=localhost;Port=5432;Database=ecommerce_it;Username=postgres;Password=postgres";

        public FakePaymentGateway PaymentGateway { get; } = new();

        static TestApiFactory()
        {
            // The API reads JWT and connection settings while the builder is created, before a
            // factory's ConfigureAppConfiguration callbacks run, so the test host supplies them
            // through environment variables (the default configuration provider reads them).
            Environment.SetEnvironmentVariable("ConnectionStrings__DefaultConnection", ConnectionString);
            Environment.SetEnvironmentVariable("Jwt__Issuer", "ECommerceIntegrationTests");
            Environment.SetEnvironmentVariable("Jwt__Audience", "ECommerceIntegrationTests");
            Environment.SetEnvironmentVariable("Jwt__Lifetime", "30");
            Environment.SetEnvironmentVariable("Jwt__SigningKey", "integration-tests-only-signing-key-0123456789");
            Environment.SetEnvironmentVariable("Database__AutoMigrate", "true");
            Environment.SetEnvironmentVariable("Payments__Provider", "Stripe");
            Environment.SetEnvironmentVariable("Payments__Currency", "EGP");
            Environment.SetEnvironmentVariable("Pricing__TaxRatePercent", "14");
            Environment.SetEnvironmentVariable("Pricing__PendingOrderExpiryMinutes", "30");
            Environment.SetEnvironmentVariable("Caching__RedisConnectionString", string.Empty);
            Environment.SetEnvironmentVariable("Swagger__Enabled", "false");
            Environment.SetEnvironmentVariable("RateLimiting__PermitLimit", "10000");
            Environment.SetEnvironmentVariable("ASPNETCORE_ENVIRONMENT", "Development");
        }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Development");

            builder.ConfigureAppConfiguration((_, configuration) =>
            {
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:DefaultConnection"] = ConnectionString,
                    ["Jwt:Issuer"] = "ECommerceIntegrationTests",
                    ["Jwt:Audience"] = "ECommerceIntegrationTests",
                    ["Jwt:Lifetime"] = "30",
                    ["Jwt:SigningKey"] = "integration-tests-only-signing-key-0123456789",
                    ["Database:AutoMigrate"] = "true",
                    ["Payments:Provider"] = "Stripe",
                    ["Payments:Currency"] = "EGP",
                    ["Pricing:TaxRatePercent"] = "14",
                    ["Pricing:PendingOrderExpiryMinutes"] = "30",
                    ["Caching:RedisConnectionString"] = "",
                    ["Swagger:Enabled"] = "false"
                });
            });

            builder.ConfigureServices(services =>
            {
                services.RemoveAll<IPaymentGateway>();
                services.AddSingleton<IPaymentGateway>(PaymentGateway);
            });
        }
    }

    [CollectionDefinition(Name)]
    public class ApiCollection : ICollectionFixture<TestApiFactory>
    {
        public const string Name = "api";
    }
}
