using E_commerce_Core.Interfaces;
using E_commerce_Core.Models;
using E_commerce_Infrastructure.Repositories.Generic;
using Microsoft.EntityFrameworkCore;

namespace E_commerce_Infrastructure.Repositories
{
    public class PaymentWebhookEventRepo : GenericRepository<PaymentWebhookEvent>, IPaymentWebhookEvent
    {
        public PaymentWebhookEventRepo(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<bool> ExistsAsync(string provider, string eventId)
        {
            return await _context.PaymentWebhookEvents
                .AsNoTracking()
                .AnyAsync(e => e.Provider == provider && e.EventId == eventId);
        }

        public async Task<bool> TryAddAsync(PaymentWebhookEvent webhookEvent)
        {
            // ON CONFLICT DO NOTHING against the unique (Provider, EventId) index makes the
            // dedupe atomic: two deliveries of the same event can never both insert.
            const string sql = """
                INSERT INTO "PaymentWebhookEvents" ("Provider", "EventId", "EventType", "ReceivedAt")
                VALUES ({0}, {1}, {2}, {3})
                ON CONFLICT ("Provider", "EventId") DO NOTHING
                """;

            var affected = await _context.Database.ExecuteSqlRawAsync(
                sql,
                webhookEvent.Provider,
                webhookEvent.EventId,
                webhookEvent.EventType,
                webhookEvent.ReceivedAt);

            return affected > 0;
        }
    }
}
