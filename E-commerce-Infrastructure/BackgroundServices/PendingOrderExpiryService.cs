using E_commerce_Application.Interfaces.Services;
using E_commerce_Application.Options;
using E_commerce_Core.Consts;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace E_commerce_Infrastructure.BackgroundServices
{
    /// <summary>
    /// Housekeeping for the checkout flow:
    /// - an order that is still unpaid after the configured window is cancelled and its stock
    ///   goes back on sale (otherwise abandoned checkouts hold inventory forever);
    /// - a pending order whose payment actually succeeded (a missed webhook) is confirmed
    ///   instead of cancelled, so a lost event never costs the customer their order;
    /// - expired idempotency keys are purged.
    /// </summary>
    public class PendingOrderExpiryService : BackgroundService
    {
        private static readonly TimeSpan Interval = TimeSpan.FromMinutes(5);
        private const int BatchSize = 100;

        private readonly IServiceScopeFactory _scopeFactory;
        private readonly PricingOptions _options;
        private readonly ILogger<PendingOrderExpiryService> _logger;

        public PendingOrderExpiryService(
            IServiceScopeFactory scopeFactory,
            IOptions<PricingOptions> options,
            ILogger<PendingOrderExpiryService> logger)
        {
            _scopeFactory = scopeFactory;
            _options = options.Value;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await SweepAsync(stoppingToken);
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    break;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Pending order sweep failed; will retry on the next cycle.");
                }

                try
                {
                    await Task.Delay(Interval, stoppingToken);
                }
                catch (OperationCanceledException)
                {
                    break;
                }
            }
        }

        private async Task SweepAsync(CancellationToken cancellationToken)
        {
            using var scope = _scopeFactory.CreateScope();
            var uow = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();
            var stock = scope.ServiceProvider.GetRequiredService<IStockReservationService>();

            var cutoff = DateTime.UtcNow.AddMinutes(-Math.Max(1, _options.PendingOrderExpiryMinutes));
            var expired = await uow.ShopOrders.GetExpiredPendingOrdersAsync(cutoff, BatchSize);

            foreach (var order in expired)
            {
                var payment = await uow.Payments.GetLatestForOrderAsync(order.Id);

                if (payment?.Status == enPaymentStatus.Succeeded)
                {
                    order.ChangeStatus(enOrderStatus.Confirmed);
                    order.PaidAt ??= DateTime.UtcNow;
                    _logger.LogWarning("Order {OrderId} was paid but still pending; confirmed during reconciliation.", order.Id);
                    continue;
                }

                order.ChangeStatus(enOrderStatus.Cancelled);
                order.CancelledAt = DateTime.UtcNow;
                await stock.ReleaseForOrderAsync(order, cancellationToken);

                _logger.LogInformation("Cancelled unpaid order {OrderId} after {Minutes} minutes and returned its stock.",
                    order.Id, _options.PendingOrderExpiryMinutes);
            }

            await uow.CompleteAsync();

            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var purged = await db.IdempotencyEntries
                .Where(entry => entry.ExpiresAt < DateTime.UtcNow)
                .ExecuteDeleteAsync(cancellationToken);

            if (purged > 0)
                _logger.LogInformation("Purged {Count} expired idempotency keys.", purged);
        }
    }
}
