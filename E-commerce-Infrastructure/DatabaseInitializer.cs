using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace E_commerce_Infrastructure
{
    /// <summary>
    /// Applies pending migrations at startup when 'Database:AutoMigrate' is enabled.
    /// Reference data (order statuses, payment types) ships inside the migrations, so a
    /// fresh database is usable immediately after the migration runs.
    /// </summary>
    public static class DatabaseInitializer
    {
        public static async Task MigrateAsync(IServiceProvider services, ILogger logger, CancellationToken cancellationToken = default)
        {
            using var scope = services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var pending = (await db.Database.GetPendingMigrationsAsync(cancellationToken)).ToList();
            if (pending.Count > 0)
            {
                logger.LogInformation("Applying {Count} pending migration(s): {Migrations}", pending.Count, string.Join(", ", pending));
                await db.Database.MigrateAsync(cancellationToken);
            }

            // Reference data is inserted with explicit ids, so advance the identity sequences
            // past the seeded rows; otherwise the first application insert collides.
            await db.Database.ExecuteSqlRawAsync(
                "SELECT setval(pg_get_serial_sequence('\"OrderStatuses\"', '\"Id\"'), COALESCE((SELECT MAX(\"Id\") FROM \"OrderStatuses\"), 1));",
                cancellationToken);
            await db.Database.ExecuteSqlRawAsync(
                "SELECT setval(pg_get_serial_sequence('\"PaymentTypes\"', '\"Id\"'), COALESCE((SELECT MAX(\"Id\") FROM \"PaymentTypes\"), 1));",
                cancellationToken);

            var statuses = await db.OrderStatuses.AsNoTracking().CountAsync(cancellationToken);
            var paymentTypes = await db.PaymentTypes.AsNoTracking().CountAsync(cancellationToken);
            logger.LogInformation("Database ready. OrderStatuses={Statuses}, PaymentTypes={PaymentTypes}", statuses, paymentTypes);
        }
    }
}
