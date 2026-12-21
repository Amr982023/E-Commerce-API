using System.Text.Json;
using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Payments;
using E_commerce_Application.Payments;
using E_commerce_Core.Consts;

namespace E_commerce_Infrastructure.Payments
{
    /// <summary>
    /// Local development gateway: it records an intent and lets the caller post a payment
    /// event to the normal webhook endpoint, so the whole checkout, confirmation and stock
    /// path runs without a Stripe account. Registered only when <c>Payments:Provider</c> is
    /// <c>Simulated</c>; never enable it in a deployment that takes real money, because the
    /// webhook payload is not signed.
    /// </summary>
    public class SimulatedPaymentGateway : IPaymentGateway
    {
        public const string ProviderName = "Simulated";

        private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

        public string Provider => ProviderName;

        public Task<PaymentIntentResult> CreatePaymentIntentAsync(PaymentIntentRequest request, CancellationToken cancellationToken = default)
        {
            var intentId = $"sim_pi_{Guid.NewGuid():N}";

            return Task.FromResult(new PaymentIntentResult(
                PaymentIntentId: intentId,
                ClientSecret: $"sim_secret_{intentId}",
                Status: enPaymentStatus.Pending,
                Amount: request.Amount,
                Currency: request.Currency));
        }

        public Task<PaymentIntentResult> GetPaymentIntentAsync(string paymentIntentId, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(new PaymentIntentResult(
                PaymentIntentId: paymentIntentId,
                ClientSecret: $"sim_secret_{paymentIntentId}",
                Status: enPaymentStatus.Pending,
                Amount: 0m,
                Currency: string.Empty));
        }

        public Task<RefundResult> RefundAsync(RefundRequest request, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(new RefundResult(
                RefundId: $"sim_re_{Guid.NewGuid():N}",
                Status: enPaymentStatus.Refunded,
                Amount: request.Amount ?? 0m));
        }

        /// <summary>
        /// Reads the event the caller posted as JSON. A real provider signs this payload; the
        /// simulated gateway is local-only, so the signature header is accepted but not checked.
        /// </summary>
        public PaymentEvent ParseWebhookEvent(string payload, string signatureHeader)
        {
            SimulatedEvent? parsed;

            try
            {
                parsed = JsonSerializer.Deserialize<SimulatedEvent>(payload, JsonOptions);
            }
            catch (JsonException)
            {
                throw new PaymentSignatureException("The simulated payment event is not valid JSON.");
            }

            if (parsed is null || string.IsNullOrWhiteSpace(parsed.PaymentIntentId))
                throw new PaymentSignatureException("The simulated payment event carries no payment intent.");

            if (!Enum.TryParse<enPaymentStatus>(parsed.Status, ignoreCase: true, out var status))
                throw new PaymentSignatureException($"Unknown simulated payment status '{parsed.Status}'.");

            return new PaymentEvent(
                EventId: string.IsNullOrWhiteSpace(parsed.EventId) ? $"sim_evt_{Guid.NewGuid():N}" : parsed.EventId!,
                EventType: string.IsNullOrWhiteSpace(parsed.EventType) ? $"simulated.payment_intent.{parsed.Status!.ToLowerInvariant()}" : parsed.EventType!,
                PaymentIntentId: parsed.PaymentIntentId,
                Status: status,
                Amount: parsed.Amount ?? 0m,
                RefundedAmount: parsed.RefundedAmount ?? 0m,
                FailureReason: parsed.FailureReason);
        }

        /// <summary>Shape the storefront posts to <c>POST /api/payment/webhook</c> in simulation.</summary>
        private sealed class SimulatedEvent
        {
            public string? EventId { get; set; }
            public string? EventType { get; set; }
            public string? PaymentIntentId { get; set; }
            public string? Status { get; set; }
            public decimal? Amount { get; set; }
            public decimal? RefundedAmount { get; set; }
            public string? FailureReason { get; set; }
        }
    }
}
