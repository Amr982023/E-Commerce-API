namespace E_commerce_Infrastructure.Payments
{
    public class StripeOptions
    {
        public const string SectionName = "Payments:Stripe";

        /// <summary>Secret API key (sk_test_... / sk_live_...). Never commit this value.</summary>
        public string SecretKey { get; set; } = string.Empty;

        /// <summary>Publishable key handed to the front end (pk_test_... / pk_live_...).</summary>
        public string PublishableKey { get; set; } = string.Empty;

        /// <summary>Signing secret of the webhook endpoint (whsec_...).</summary>
        public string WebhookSecret { get; set; } = string.Empty;

        /// <summary>Tolerance in seconds for webhook timestamps.</summary>
        public long WebhookToleranceSeconds { get; set; } = 300;

        public bool IsConfigured => !string.IsNullOrWhiteSpace(SecretKey);
    }
}
