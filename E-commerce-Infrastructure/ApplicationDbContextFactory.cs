using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace E_commerce_Infrastructure
{
    /// <summary>
    /// Design-time factory so `dotnet ef` can build the model without starting the API.
    /// The connection string is only used to pick the provider; generating a migration
    /// does not open a connection.
    /// </summary>
    public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
    {
        public ApplicationDbContext CreateDbContext(string[] args)
        {
            var connectionString =
                Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
                ?? "Host=localhost;Port=5432;Database=ecommerce_dev;Username=postgres;Password=postgres";

            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseNpgsql(connectionString, npgsql =>
                    npgsql.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.GetName().Name))
                .Options;

            return new ApplicationDbContext(options);
        }
    }
}
