using E_commerce_Application.DTOs.CheckoutDTOs;
using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Services;
using E_commerce_Application.Options;
using E_commerce_Application.Pricing;
using E_commerce_Core.Consts;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using E_commerce_Core.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace E_commerce_Application.Services
{
    public class CheckoutService : ICheckoutService
    {
        private readonly IUnitOfWork _uow;
        private readonly IOrderPricingService _pricing;
        private readonly IStockReservationService _stock;
        private readonly IPaymentService _payments;
        private readonly PaymentsOptions _paymentsOptions;
        private readonly ILogger<CheckoutService> _logger;

        public CheckoutService(
            IUnitOfWork uow,
            IOrderPricingService pricing,
            IStockReservationService stock,
            IPaymentService payments,
            IOptions<PaymentsOptions> paymentsOptions,
            ILogger<CheckoutService> logger)
        {
            _uow = uow;
            _pricing = pricing;
            _stock = stock;
            _payments = payments;
            _paymentsOptions = paymentsOptions.Value;
            _logger = logger;
        }

        public async Task<CheckoutResultDto> CreateOrderAsync(int accountId, CheckoutRequestDto request, string idempotencyKey, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(idempotencyKey))
                throw new ValidationFailedException("The Idempotency-Key header is required for checkout.");

            var account = await _uow.Accounts.GetByIdAsync(accountId)
                ?? throw new NotFoundException($"Account {accountId} was not found.");

            // Second line of defence behind the idempotency filter: an order already created for
            // this key is returned instead of a duplicate being placed.
            var existingOrder = await _uow.ShopOrders.GetByIdempotencyKeyAsync(account.UserId, idempotencyKey);
            if (existingOrder is not null)
            {
                _logger.LogInformation("Checkout replayed for order {OrderId} with idempotency key {Key}", existingOrder.Id, idempotencyKey);
                return await BuildResultAsync(existingOrder, accountId, idempotencyKey, replayed: true, cancellationToken);
            }

            var address = await _uow.Addresses.GetByIdAsync(request.ShippingAddressId)
                ?? throw new NotFoundException($"Address {request.ShippingAddressId} was not found.");

            if (address.AccountId != accountId)
                throw new ForbiddenException("That shipping address belongs to another account.");

            var shipping = await _uow.ShippingMethods.GetByIdAsync(request.ShippingMethodId)
                ?? throw new NotFoundException($"Shipping method {request.ShippingMethodId} was not found.");

            var (lines, promotion) = await BuildPricedInputAsync(accountId, request);

            var now = DateTime.UtcNow;
            var pricing = _pricing.Calculate(lines, shipping.Price, promotion, now);

            var order = new ShopOrder
            {
                UserId = account.UserId,
                OrderDate = now,
                OrderStatusId = (int)enOrderStatus.Pending,
                ShippingAddressId = address.Id,
                ShippingMethodId = shipping.Id,
                PaymentMethodId = request.PaymentMethodId,
                PromotionId = promotion?.Id,
                IdempotencyKey = idempotencyKey,
                Currency = _paymentsOptions.Currency
            };
            order.ApplyPricing(pricing);

            foreach (var line in lines)
            {
                order.OrderLines.Add(new OrderLine
                {
                    ProductItemId = line.ProductItemId,
                    Price = line.UnitPrice,
                    Qty = line.Quantity
                });
            }

            // Stock reservation and order creation share one transaction: if any line cannot be
            // reserved, the units already taken by earlier lines are rolled back with it.
            await _uow.ExecuteInTransactionAsync(async token =>
            {
                await _stock.ReserveAsync(lines, token);
                await _uow.ShopOrders.AddAsync(order);
                await _uow.ShoppingCarts.ClearCartAsync(accountId);
                return true;
            }, cancellationToken);

            _logger.LogInformation("Order {OrderId} created for account {AccountId} with total {Total} {Currency}",
                order.Id, accountId, order.OrderTotalCost, order.Currency);

            return await BuildResultAsync(order, accountId, idempotencyKey, replayed: false, cancellationToken);
        }

        /// <summary>
        /// Reads the cart and resolves the coupon into the inputs the pricing service needs.
        /// Shared by checkout and the quote endpoint so both price the cart identically.
        /// </summary>
        private async Task<(List<PricedLine> Lines, Promotion? Promotion)> BuildPricedInputAsync(int accountId, CheckoutRequestDto request)
        {
            var cart = await _uow.ShoppingCarts.GetCartWithItemsAsync(accountId);
            var items = cart?.Items?.Where(item => item.ProductItem is not null).ToList() ?? new List<ShoppingCartItem>();
            if (items.Count == 0)
                throw new ValidationFailedException("The cart is empty.");

            var lines = items
                .Select(item => new PricedLine(
                    item.ProductItemId,
                    item.ProductItem.SKU ?? $"Item {item.ProductItemId}",
                    item.ProductItem.Product?.CategoryId ?? 0,
                    item.ProductItem.Price,
                    item.Qty))
                .ToList();

            Promotion? promotion = null;
            if (!string.IsNullOrWhiteSpace(request.PromotionCode))
            {
                promotion = await _uow.Promotions.GetByCodeAsync(request.PromotionCode)
                    ?? throw new ValidationFailedException($"Promotion code '{request.PromotionCode}' is not valid.");
            }

            return (lines, promotion);
        }

        public async Task<CheckoutQuoteDto> QuoteAsync(int accountId, CheckoutRequestDto request, CancellationToken cancellationToken = default)
        {
            _ = await _uow.Accounts.GetByIdAsync(accountId)
                ?? throw new NotFoundException($"Account {accountId} was not found.");

            // Shipping is optional while the customer is still choosing one.
            var shippingCost = 0m;
            if (request.ShippingMethodId > 0)
            {
                var shipping = await _uow.ShippingMethods.GetByIdAsync(request.ShippingMethodId)
                    ?? throw new NotFoundException($"Shipping method {request.ShippingMethodId} was not found.");

                shippingCost = shipping.Price;
            }

            if (request.ShippingAddressId > 0)
            {
                var address = await _uow.Addresses.GetByIdAsync(request.ShippingAddressId)
                    ?? throw new NotFoundException($"Address {request.ShippingAddressId} was not found.");

                if (address.AccountId != accountId)
                    throw new ForbiddenException("That shipping address belongs to another account.");
            }

            var (lines, promotion) = await BuildPricedInputAsync(accountId, request);
            var pricing = _pricing.Calculate(lines, shippingCost, promotion, DateTime.UtcNow);

            return new CheckoutQuoteDto
            {
                Subtotal = pricing.Subtotal,
                DiscountAmount = pricing.DiscountAmount,
                ShippingCost = pricing.ShippingCost,
                TaxAmount = pricing.TaxAmount,
                Total = pricing.Total,
                Currency = _paymentsOptions.Currency,
                PromotionCode = promotion?.Code,
                PromotionName = promotion?.Name,
                LineCount = lines.Count
            };
        }

        private async Task<CheckoutResultDto> BuildResultAsync(ShopOrder order, int accountId, string idempotencyKey, bool replayed, CancellationToken cancellationToken)
        {
            var result = new CheckoutResultDto
            {
                OrderId = order.Id,
                Status = order.StatusValue,
                Subtotal = order.Subtotal,
                DiscountAmount = order.DiscountAmount,
                ShippingCost = order.ShippingCost,
                TaxAmount = order.TaxAmount,
                Total = order.OrderTotalCost,
                Currency = order.Currency,
                Replayed = replayed
            };

            // Only an order awaiting payment gets a payment intent. The provider call is made
            // outside the transaction so a slow gateway never holds a database lock.
            if (order.StatusValue == enOrderStatus.Pending)
                result.Payment = await _payments.CreateIntentForOrderAsync(accountId, order.Id, idempotencyKey, cancellationToken);

            return result;
        }
    }
}
