namespace E_commerce_Core.Models
{
    /// <summary>
    /// Record of a provider webhook already handled, so a redelivered event cannot be
    /// applied twice (Stripe retries for up to three days).
    /// </summary>
    public class PaymentWebhookEvent
    {
        public int Id { get; set; }
        public string Provider { get; set; } = string.Empty;
        public string EventId { get; set; } = string.Empty;
        public string EventType { get; set; } = string.Empty;
        public DateTime ReceivedAt { get; set; }
        public DateTime? ProcessedAt { get; set; }
    }
}
