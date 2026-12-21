using E_commerce_Core.Models;

namespace E_commerce_Core.Interfaces
{
    public interface IPaymentWebhookEvent : IGenericRepository<PaymentWebhookEvent>
    {
        Task<bool> ExistsAsync(string provider, string eventId);

        /// <summary>
        /// Inserts the event if it has not been seen before. Returns false when the provider
        /// redelivered an event we already handled. Atomic, so concurrent deliveries cannot
        /// both apply the same event.
        /// </summary>
        Task<bool> TryAddAsync(PaymentWebhookEvent webhookEvent);
    }
}
