using System.Text.Json;
using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Payments;
using E_commerce_Application.Payments;
using E_commerce_Core.Consts;

namespace E_commerce_IntegrationTests
{
    /// <summary>
    /// Stands in for Stripe so integration tests never call a real payment provider. It records
    /// every intent it hands out and turns a small JSON payload into a webhook event.
    /// </summary>
    public class FakePaymentGateway : IPaymentGateway
    {
        public List<PaymentIntentRequest> Requests { get; } = new();

        public string Provider => "Fake";

        public Task<PaymentIntentResult> CreatePaymentIntentAsync(PaymentIntentRequest request, CancellationToken cancellationToken = default)
        {
            Requests.Add(request);

            return Task.FromResult(new PaymentIntentResult(
                PaymentIntentId: $"pi_test_{Guid.NewGuid():N}",
                ClientSecret: "secret_test",
                Status: enPaymentStatus.Pending,
                Amount: request.Amount,
                Currency: request.Currency));
        }

        public Task<PaymentIntentResult> GetPaymentIntentAsync(string paymentIntentId, CancellationToken cancellationToken = default)
            => Task.FromResult(new PaymentIntentResult(paymentIntentId, "secret_test", enPaymentStatus.Pending, 0m, "EGP"));

        public Task<RefundResult> RefundAsync(RefundRequest request, CancellationToken cancellationToken = default)
            => Task.FromResult(new RefundResult($"re_test_{Guid.NewGuid():N}", enPaymentStatus.Refunded, request.Amount ?? 0m));

        public PaymentEvent ParseWebhookEvent(string payload, string signatureHeader)
        {
            if (string.IsNullOrWhiteSpace(signatureHeader))
                throw new PaymentSignatureException("Missing signature.");

            using var document = JsonDocument.Parse(payload);
            var root = document.RootElement;

            var type = root.GetProperty("type").GetString() ?? "payment_intent.succeeded";
            var status = type switch
            {
                "payment_intent.succeeded" => enPaymentStatus.Succeeded,
                "payment_intent.payment_failed" => enPaymentStatus.Failed,
                _ => enPaymentStatus.Pending
            };

            return new PaymentEvent(
                EventId: root.GetProperty("id").GetString() ?? Guid.NewGuid().ToString("N"),
                EventType: type,
                PaymentIntentId: root.GetProperty("paymentIntentId").GetString(),
                Status: status,
                Amount: root.TryGetProperty("amount", out var amount) ? amount.GetDecimal() : 0m,
                RefundedAmount: 0m,
                FailureReason: null);
        }
    }
}
