using E_commerce_Application.DTOs.PaymentDTOs;
using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Payments;
using E_commerce_Application.Interfaces.Services;
using E_commerce_Application.Options;
using E_commerce_Core.Consts;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using E_commerce_Core.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace E_commerce_Application.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly IUnitOfWork _uow;
        private readonly IPaymentGateway _gateway;
        private readonly PaymentsOptions _options;
        private readonly IStockReservationService _stock;
        private readonly ILogger<PaymentService> _logger;

        public PaymentService(
            IUnitOfWork uow,
            IPaymentGateway gateway,
            IOptions<PaymentsOptions> options,
            IStockReservationService stock,
            ILogger<PaymentService> logger)
        {
            _uow = uow;
            _gateway = gateway;
            _options = options.Value;
            _stock = stock;
            _logger = logger;
        }

        public async Task<PaymentIntentResponseDto> CreateIntentForOrderAsync(int accountId, int orderId, string idempotencyKey, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(idempotencyKey))
                throw new ValidationFailedException("The Idempotency-Key header is required for payment requests.");

            var account = await _uow.Accounts.GetByIdAsync(accountId)
                ?? throw new NotFoundException($"Account {accountId} was not found.");

            var order = await _uow.ShopOrders.GetOrderWithDetailsAsync(orderId)
                ?? throw new NotFoundException($"Order {orderId} was not found.");

            if (order.UserId != account.UserId)
                throw new ForbiddenException("This order belongs to another customer.");

            if (order.StatusValue != enOrderStatus.Pending)
                throw new ConflictException($"Order {orderId} is {order.StatusValue} and cannot be paid.");

            // Idempotent replay: the same key on the same order returns the same intent instead
            // of charging the customer twice.
            var previous = await _uow.Payments.GetByIdempotencyKeyAsync(orderId, idempotencyKey);
            if (previous is not null)
            {
                _logger.LogInformation("Replaying payment intent for order {OrderId} with idempotency key {Key}", orderId, idempotencyKey);

                string? clientSecret = null;
                if (!string.IsNullOrWhiteSpace(previous.ProviderPaymentId))
                {
                    var existing = await _gateway.GetPaymentIntentAsync(previous.ProviderPaymentId!, cancellationToken);
                    clientSecret = existing.ClientSecret;
                }

                return Map(previous, clientSecret);
            }

            var intent = await _gateway.CreatePaymentIntentAsync(
                new Payments.PaymentIntentRequest(
                    Amount: order.OrderTotalCost,
                    Currency: _options.Currency,
                    OrderId: order.Id,
                    CustomerEmail: account.User?.Email,
                    Description: $"Order #{order.Id}",
                    IdempotencyKey: idempotencyKey,
                    Metadata: new Dictionary<string, string>
                    {
                        ["orderId"] = order.Id.ToString(),
                        ["accountId"] = accountId.ToString()
                    }),
                cancellationToken);

            var payment = new Payment
            {
                ShopOrderId = order.Id,
                Provider = _gateway.Provider,
                ProviderPaymentId = intent.PaymentIntentId,
                Amount = intent.Amount,
                Currency = intent.Currency,
                Status = intent.Status,
                FailureReason = intent.FailureReason,
                IdempotencyKey = idempotencyKey,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            await _uow.Payments.AddAsync(payment);
            await _uow.CompleteAsync();

            return Map(payment, intent.ClientSecret);
        }

        public async Task<PaymentDto?> GetForOrderAsync(int accountId, int orderId, CancellationToken cancellationToken = default)
        {
            var account = await _uow.Accounts.GetByIdAsync(accountId)
                ?? throw new NotFoundException($"Account {accountId} was not found.");

            var order = await _uow.ShopOrders.GetByIdAsync(orderId)
                ?? throw new NotFoundException($"Order {orderId} was not found.");

            if (order.UserId != account.UserId)
                throw new ForbiddenException("This order belongs to another customer.");

            var payment = await _uow.Payments.GetLatestForOrderAsync(orderId);
            if (payment is null)
                return null;

            return new PaymentDto
            {
                PaymentId = payment.Id,
                OrderId = payment.ShopOrderId,
                Provider = payment.Provider,
                Amount = payment.Amount,
                RefundedAmount = payment.RefundedAmount,
                Currency = payment.Currency,
                Status = payment.Status,
                FailureReason = payment.FailureReason,
                CreatedAt = payment.CreatedAt,
                UpdatedAt = payment.UpdatedAt
            };
        }

        public async Task HandleWebhookAsync(string payload, string signatureHeader, CancellationToken cancellationToken = default)
        {
            // Throws PaymentSignatureException when the payload was not signed by the provider.
            var providerEvent = _gateway.ParseWebhookEvent(payload, signatureHeader);

            var isNew = await _uow.PaymentWebhookEvents.TryAddAsync(new PaymentWebhookEvent
            {
                Provider = _gateway.Provider,
                EventId = providerEvent.EventId,
                EventType = providerEvent.EventType,
                ReceivedAt = DateTime.UtcNow
            });

            if (!isNew)
            {
                _logger.LogInformation("Ignoring duplicate webhook {EventId} ({EventType})", providerEvent.EventId, providerEvent.EventType);
                return;
            }

            if (string.IsNullOrWhiteSpace(providerEvent.PaymentIntentId))
            {
                _logger.LogInformation("Webhook {EventId} of type {EventType} carries no payment intent; recorded only.", providerEvent.EventId, providerEvent.EventType);
                await _uow.CompleteAsync();
                return;
            }

            var payment = await _uow.Payments.GetByProviderPaymentIdAsync(_gateway.Provider, providerEvent.PaymentIntentId!);
            if (payment is null)
            {
                _logger.LogWarning("Webhook {EventId} references unknown payment intent {IntentId}", providerEvent.EventId, providerEvent.PaymentIntentId);
                await _uow.CompleteAsync();
                return;
            }

            payment.Status = providerEvent.Status;
            payment.RefundedAmount = providerEvent.RefundedAmount > 0 ? providerEvent.RefundedAmount : payment.RefundedAmount;
            payment.FailureReason = providerEvent.FailureReason ?? payment.FailureReason;
            payment.UpdatedAt = DateTime.UtcNow;

            var order = await _uow.ShopOrders.GetOrderWithDetailsAsync(payment.ShopOrderId);
            if (order is not null)
            {
                switch (providerEvent.Status)
                {
                    case enPaymentStatus.Succeeded:
                        if (order.StatusValue == enOrderStatus.Pending)
                        {
                            order.ChangeStatus(enOrderStatus.Confirmed);
                            order.PaidAt = DateTime.UtcNow;
                        }
                        break;
                    case enPaymentStatus.Failed:
                    case enPaymentStatus.Cancelled:
                        if (order.StatusValue == enOrderStatus.Pending)
                        {
                            order.ChangeStatus(enOrderStatus.FailedPayment);
                            // Payment will never arrive, so give the units back immediately
                            // instead of waiting for the expiry sweeper.
                            await _stock.ReleaseForOrderAsync(order, cancellationToken);
                        }
                        break;
                    case enPaymentStatus.Refunded:
                        if (order.StatusValue is enOrderStatus.Delivered or enOrderStatus.Returned)
                            order.ChangeStatus(enOrderStatus.Refunded);
                        break;
                }
            }

            await _uow.CompleteAsync();

            _logger.LogInformation(
                "Applied webhook {EventId} ({EventType}): payment {PaymentId} is now {Status}",
                providerEvent.EventId, providerEvent.EventType, payment.Id, payment.Status);
        }

        private static PaymentIntentResponseDto Map(Payment payment, string? clientSecret) => new()
        {
            PaymentId = payment.Id,
            OrderId = payment.ShopOrderId,
            Provider = payment.Provider,
            PaymentIntentId = payment.ProviderPaymentId,
            ClientSecret = clientSecret,
            Amount = payment.Amount,
            Currency = payment.Currency,
            Status = payment.Status
        };
    }
}
