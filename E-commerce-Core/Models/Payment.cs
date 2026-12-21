using E_commerce_Core.Consts;

namespace E_commerce_Core.Models
{
    /// <summary>
    /// One payment attempt for an order. An order can have several attempts (a failed card
    /// followed by a successful one); the provider reference is unique per provider.
    /// </summary>
    public class Payment
    {
        public int Id { get; set; }

        public int ShopOrderId { get; set; }
        public ShopOrder ShopOrder { get; set; }

        public string Provider { get; set; } = string.Empty;
        public string? ProviderPaymentId { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = string.Empty;
        public enPaymentStatus Status { get; set; }
        public decimal RefundedAmount { get; set; }
        public string? FailureReason { get; set; }

        /// <summary>Client-supplied key that makes repeated create-intent calls a no-op.</summary>
        public string? IdempotencyKey { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
