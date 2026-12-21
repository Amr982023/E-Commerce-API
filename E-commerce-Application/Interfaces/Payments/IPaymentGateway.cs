using E_commerce_Application.Payments;

namespace E_commerce_Application.Interfaces.Payments
{
    /// <summary>
    /// Payment provider abstraction. Business logic depends only on this interface, so
    /// swapping Stripe for Paymob means adding another implementation and changing the
    /// registered provider, with no change to services or controllers.
    /// </summary>
    public interface IPaymentGateway
    {
        /// <summary>Stable provider name stored on payments and webhook records ("Stripe", "Paymob").</summary>
        string Provider { get; }

        Task<PaymentIntentResult> CreatePaymentIntentAsync(PaymentIntentRequest request, CancellationToken cancellationToken = default);

        Task<PaymentIntentResult> GetPaymentIntentAsync(string paymentIntentId, CancellationToken cancellationToken = default);

        Task<RefundResult> RefundAsync(RefundRequest request, CancellationToken cancellationToken = default);

        /// <summary>
        /// Verifies the webhook signature and maps the payload. Throws
        /// <see cref="Exceptions.PaymentSignatureException"/> when the signature is not valid.
        /// </summary>
        PaymentEvent ParseWebhookEvent(string payload, string signatureHeader);
    }
}
