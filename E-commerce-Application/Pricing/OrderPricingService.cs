using E_commerce_Application.Exceptions;
using E_commerce_Application.Options;
using E_commerce_Core.Domain;
using E_commerce_Core.Models;
using Microsoft.Extensions.Options;

namespace E_commerce_Application.Pricing
{
    /// <summary>
    /// Server-side money calculation. The client never sends prices or totals: the catalogue
    /// price, the shipping method price, the promotion rate and the configured tax rate are the
    /// only inputs, and rounding happens once per component.
    /// </summary>
    public class OrderPricingService : IOrderPricingService
    {
        private readonly PricingOptions _options;

        public OrderPricingService(IOptions<PricingOptions> options)
        {
            _options = options.Value;
        }

        public void ValidatePromotion(Promotion promotion, DateTime nowUtc)
        {
            if (!promotion.IsActive)
                throw new ValidationFailedException($"Promotion '{promotion.Name}' is no longer available.");

            if (promotion.StartDate > nowUtc)
                throw new ValidationFailedException($"Promotion '{promotion.Name}' starts on {promotion.StartDate:yyyy-MM-dd}.");

            if (promotion.EndDate < nowUtc)
                throw new ValidationFailedException($"Promotion '{promotion.Name}' expired on {promotion.EndDate:yyyy-MM-dd}.");

            if (promotion.DiscountRate <= 0 || promotion.DiscountRate > 100)
                throw new ValidationFailedException($"Promotion '{promotion.Name}' has an invalid discount rate.");
        }

        public OrderPricing Calculate(IReadOnlyCollection<PricedLine> lines, decimal shippingCost, Promotion? promotion, DateTime nowUtc)
        {
            if (lines.Count == 0)
                throw new ValidationFailedException("The cart is empty.");

            if (shippingCost < 0)
                throw new ValidationFailedException("Shipping cost cannot be negative.");

            var subtotal = Round(lines.Sum(line => line.LineTotal));

            var discount = 0m;
            if (promotion is not null)
            {
                ValidatePromotion(promotion, nowUtc);

                var categories = promotion.PromotionCategories?
                    .Select(pc => pc.CategoryId)
                    .ToHashSet() ?? new HashSet<int>();

                // A promotion without categories applies to the whole cart.
                var eligible = categories.Count == 0
                    ? subtotal
                    : Round(lines.Where(line => categories.Contains(line.CategoryId)).Sum(line => line.LineTotal));

                discount = Round(eligible * promotion.DiscountRate / 100m);
                if (discount > subtotal)
                    discount = subtotal;
            }

            var taxable = subtotal - discount;
            var tax = Round(taxable * _options.TaxRatePercent / 100m);
            var total = Round(taxable + shippingCost + tax);

            return new OrderPricing(subtotal, discount, Round(shippingCost), tax, total);
        }

        private static decimal Round(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero);
    }
}
