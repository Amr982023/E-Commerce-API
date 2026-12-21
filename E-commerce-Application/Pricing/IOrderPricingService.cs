using E_commerce_Core.Domain;
using E_commerce_Core.Models;

namespace E_commerce_Application.Pricing
{
    public interface IOrderPricingService
    {
        /// <summary>
        /// Calculates subtotal, discount, shipping, tax and total for a set of lines.
        /// Throws <see cref="Exceptions.ValidationFailedException"/> when the promotion is not
        /// usable right now.
        /// </summary>
        OrderPricing Calculate(IReadOnlyCollection<PricedLine> lines, decimal shippingCost, Promotion? promotion, DateTime nowUtc);

        /// <summary>Checks the promotion's active flag and validity window.</summary>
        void ValidatePromotion(Promotion promotion, DateTime nowUtc);
    }
}
