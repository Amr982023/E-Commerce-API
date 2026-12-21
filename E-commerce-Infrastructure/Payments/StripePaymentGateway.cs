using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Payments;
using E_commerce_Application.Payments;
using E_commerce_Core.Consts;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Stripe;

namespace E_commerce_Infrastructure.Payments
{
    /// <summary>
    /// Stripe implementation of <see cref="IPaymentGateway"/>. Everything Stripe-specific
    /// (SDK types, minor-unit amounts, status strings, webhook signing) stays in this class,
    /// so replacing it with Paymob touches no business logic.
    /// </summary>
    public class StripePaymentGateway : IPaymentGateway
    {
        public const string ProviderName = "Stripe";

        private readonly StripeOptions _options;
        private readonly ILogger<StripePaymentGateway> _logger;

        public StripePaymentGateway(IOptions<StripeOptions> options, ILogger<StripePaymentGateway> logger)
        {
            _options = options.Value;
            _logger = logger;
        }

        public string Provider => ProviderName;

        public async Task<PaymentIntentResult> CreatePaymentIntentAsync(PaymentIntentRequest request, CancellationToken cancellationToken = default)
        {
            EnsureConfigured();

            var service = new PaymentIntentService();
            try
            {
                var intent = await service.CreateAsync(
                    new PaymentIntentCreateOptions
                    {
                        Amount = ToMinorUnits(request.Amount),
                        Currency = request.Currency.ToLowerInvariant(),
                        Description = request.Description,
                        ReceiptEmail = request.CustomerEmail,
                        Metadata = request.Metadata is null
                            ? new Dictionary<string, string>()
                            : new Dictionary<string, string>(request.Metadata),
                        AutomaticPaymentMethods = new PaymentIntentAutomaticPaymentMethodsOptions { Enabled = true }
                    },
                    RequestOptions(request.IdempotencyKey),
                    cancellationToken);

                return MapIntent(intent);
            }
            catch (StripeException ex)
            {
                _logger.LogError(ex, "Stripe rejected the payment intent for order {OrderId}", request.OrderId);
                throw new PaymentProviderException($"Stripe rejected the payment request: {ex.Message}", ex);
            }
        }

        public async Task<PaymentIntentResult> GetPaymentIntentAsync(string paymentIntentId, CancellationToken cancellationToken = default)
        {
            EnsureConfigured();

            var service = new PaymentIntentService();
            try
            {
                var intent = await service.GetAsync(paymentIntentId, null, new RequestOptions { ApiKey = _options.SecretKey }, cancellationToken);
                return MapIntent(intent);
            }
            catch (StripeException ex)
            {
                throw new PaymentProviderException($"Stripe could not read payment intent {paymentIntentId}: {ex.Message}", ex);
            }
        }

        public async Task<RefundResult> RefundAsync(RefundRequest request, CancellationToken cancellationToken = default)
        {
            EnsureConfigured();

            var service = new RefundService();
            try
            {
                var refund = await service.CreateAsync(
                    new RefundCreateOptions
                    {
                        PaymentIntent = request.PaymentIntentId,
                        Amount = request.Amount.HasValue ? ToMinorUnits(request.Amount.Value) : null,
                        Reason = request.Reason
                    },
                    RequestOptions(request.IdempotencyKey),
                    cancellationToken);

                return new RefundResult(
                    refund.Id,
                    refund.Status == "succeeded" ? enPaymentStatus.Refunded : enPaymentStatus.Processing,
                    FromMinorUnits(refund.Amount));
            }
            catch (StripeException ex)
            {
                throw new PaymentProviderException($"Stripe rejected the refund: {ex.Message}", ex);
            }
        }

        public PaymentEvent ParseWebhookEvent(string payload, string signatureHeader)
        {
            EnsureConfigured();

            if (string.IsNullOrWhiteSpace(_options.WebhookSecret))
                throw new PaymentConfigurationException(
                    "Payments:Stripe:WebhookSecret is not configured, so webhook signatures cannot be verified.");

            Event stripeEvent;
            try
            {
                stripeEvent = EventUtility.ConstructEvent(
                    payload,
                    signatureHeader,
                    _options.WebhookSecret,
                    _options.WebhookToleranceSeconds,
                    throwOnApiVersionMismatch: false);
            }
            catch (StripeException ex)
            {
                throw new PaymentSignatureException($"Stripe webhook signature verification failed: {ex.Message}");
            }

            if (stripeEvent.Data.Object is PaymentIntent intent)
            {
                var refundedMinor = intent.LatestCharge?.AmountRefunded ?? 0;

                var status = stripeEvent.Type switch
                {
                    "payment_intent.succeeded" => enPaymentStatus.Succeeded,
                    "payment_intent.payment_failed" => enPaymentStatus.Failed,
                    "payment_intent.canceled" => enPaymentStatus.Cancelled,
                    "charge.refunded" => refundedMinor >= intent.Amount && intent.Amount > 0
                        ? enPaymentStatus.Refunded
                        : enPaymentStatus.PartiallyRefunded,
                    _ => MapStatus(intent.Status)
                };

                return new PaymentEvent(
                    stripeEvent.Id,
                    stripeEvent.Type,
                    intent.Id,
                    status,
                    FromMinorUnits(intent.Amount),
                    FromMinorUnits(refundedMinor),
                    intent.LastPaymentError?.Message);
            }

            if (stripeEvent.Data.Object is Charge charge)
            {
                var status = charge.Refunded
                    ? enPaymentStatus.Refunded
                    : charge.AmountRefunded > 0
                        ? enPaymentStatus.PartiallyRefunded
                        : MapStatus(charge.Status);

                return new PaymentEvent(
                    stripeEvent.Id,
                    stripeEvent.Type,
                    charge.PaymentIntentId,
                    status,
                    FromMinorUnits(charge.Amount),
                    FromMinorUnits(charge.AmountRefunded),
                    charge.FailureMessage);
            }

            return new PaymentEvent(stripeEvent.Id, stripeEvent.Type, null, enPaymentStatus.Pending, 0m, 0m, null);
        }

        private RequestOptions RequestOptions(string? idempotencyKey) => new()
        {
            ApiKey = _options.SecretKey,
            IdempotencyKey = idempotencyKey
        };

        private void EnsureConfigured()
        {
            if (!_options.IsConfigured)
                throw new PaymentConfigurationException(
                    "Stripe is not configured. Set Payments:Stripe:SecretKey (and WebhookSecret) with user-secrets or environment variables.");
        }

        private static PaymentIntentResult MapIntent(PaymentIntent intent) => new(
            intent.Id,
            intent.ClientSecret,
            MapStatus(intent.Status),
            FromMinorUnits(intent.Amount),
            intent.Currency?.ToUpperInvariant() ?? string.Empty,
            intent.LastPaymentError?.Message);

        private static enPaymentStatus MapStatus(string? status) => status switch
        {
            "succeeded" => enPaymentStatus.Succeeded,
            "processing" => enPaymentStatus.Processing,
            "requires_action" or "requires_confirmation" => enPaymentStatus.RequiresAction,
            "canceled" => enPaymentStatus.Cancelled,
            "requires_payment_method" => enPaymentStatus.Pending,
            _ => enPaymentStatus.Pending
        };

        private static long ToMinorUnits(decimal amount) => (long)Math.Round(amount * 100m, MidpointRounding.AwayFromZero);

        private static decimal FromMinorUnits(long amount) => amount / 100m;
    }
}
