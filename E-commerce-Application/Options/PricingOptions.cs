namespace E_commerce_Application.Options
{
    public class PricingOptions
    {
        public const string SectionName = "Pricing";

        /// <summary>Tax added on the discounted goods subtotal. 14 means 14%.</summary>
        public decimal TaxRatePercent { get; set; }

        /// <summary>How long an unpaid order keeps its reserved stock before it is cancelled.</summary>
        public int PendingOrderExpiryMinutes { get; set; } = 30;

        /// <summary>How long an idempotency key is remembered.</summary>
        public int IdempotencyRetentionHours { get; set; } = 24;
    }
}
