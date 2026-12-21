using E_commerce_Core.Consts;
using E_commerce_Core.Domain;
using E_commerce_Core.Exceptions;

namespace E_commerce_Core.Models
{
    public class ShopOrder
    {
        public int Id { get; set; }
        public DateTime OrderDate { get; set; }

        /// <summary>Grand total: subtotal - discount + shipping + tax.</summary>
        public decimal OrderTotalCost { get; set; }

        public decimal Subtotal { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal ShippingCost { get; set; }
        public decimal TaxAmount { get; set; }
        public string Currency { get; set; } = "EGP";

        public int UserId { get; set; }
        public User User { get; set; }

        /// <summary>
        /// Null for gateway payments (Stripe, Paymob): the card lives at the provider, so
        /// there is no stored instrument to point at. Set for saved/manual methods.
        /// </summary>
        public int? PaymentMethodId { get; set; }
        public PaymentMethod? PaymentMethod { get; set; }

        public int ShippingAddressId { get; set; }
        public Address ShippingAddress { get; set; }

        public int ShippingMethodId { get; set; }
        public ShippingMethod ShippingMethod { get; set; }

        public int OrderStatusId { get; set; }
        public OrderStatus Status { get; set; }

        public int? PromotionId { get; set; }
        public Promotion? Promotion { get; set; }

        /// <summary>Key supplied by the client on checkout; makes retried checkouts idempotent.</summary>
        public string? IdempotencyKey { get; set; }

        public DateTime? PaidAt { get; set; }
        public DateTime? CancelledAt { get; set; }

        /// <summary>Set when the reserved stock has been returned, so it is never released twice.</summary>
        public DateTime? StockReleasedAt { get; set; }

        public ICollection<OrderLine> OrderLines { get; set; } = new List<OrderLine>();

        public enOrderStatus StatusValue => (enOrderStatus)OrderStatusId;

        /// <summary>Moves the order to <paramref name="next"/> if the lifecycle allows it.</summary>
        public void ChangeStatus(enOrderStatus next)
        {
            var current = StatusValue;
            if (!OrderStatusPolicy.CanTransition(current, next))
                throw new DomainRuleException($"Order {Id} cannot move from {current} to {next}.");

            OrderStatusId = (int)next;
        }

        /// <summary>
        /// Applies a server-calculated breakdown. Kept in the domain so the invariant
        /// "total equals its parts" cannot be skipped by a caller.
        /// </summary>
        public void ApplyPricing(OrderPricing pricing)
        {
            if (pricing.Subtotal < 0 || pricing.DiscountAmount < 0 || pricing.ShippingCost < 0 || pricing.TaxAmount < 0)
                throw new DomainRuleException("Order amounts cannot be negative.");

            if (pricing.DiscountAmount > pricing.Subtotal)
                throw new DomainRuleException("The discount cannot be larger than the order subtotal.");

            var expected = pricing.Subtotal - pricing.DiscountAmount + pricing.ShippingCost + pricing.TaxAmount;
            if (pricing.Total != expected)
                throw new DomainRuleException($"Order total {pricing.Total} does not match its parts ({expected}).");

            Subtotal = pricing.Subtotal;
            DiscountAmount = pricing.DiscountAmount;
            ShippingCost = pricing.ShippingCost;
            TaxAmount = pricing.TaxAmount;
            OrderTotalCost = pricing.Total;
        }
    }
}
