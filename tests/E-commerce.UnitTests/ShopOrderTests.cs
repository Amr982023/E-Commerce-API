using E_commerce_Core.Domain;
using E_commerce_Core.Exceptions;
using E_commerce_Core.Models;
using Xunit;

namespace E_commerce_UnitTests
{
    public class ShopOrderTests
    {
        [Fact]
        public void ApplyPricing_stores_the_breakdown_and_the_total()
        {
            var order = new ShopOrder();

            order.ApplyPricing(new OrderPricing(Subtotal: 200m, DiscountAmount: 20m, ShippingCost: 15m, TaxAmount: 18m, Total: 213m));

            Assert.Equal(200m, order.Subtotal);
            Assert.Equal(20m, order.DiscountAmount);
            Assert.Equal(15m, order.ShippingCost);
            Assert.Equal(18m, order.TaxAmount);
            Assert.Equal(213m, order.OrderTotalCost);
        }

        [Fact]
        public void ApplyPricing_rejects_a_total_that_does_not_match_its_parts()
        {
            var order = new ShopOrder();

            Assert.Throws<DomainRuleException>(() =>
                order.ApplyPricing(new OrderPricing(100m, 0m, 10m, 0m, Total: 90m)));
        }

        [Fact]
        public void ApplyPricing_rejects_negative_amounts()
        {
            var order = new ShopOrder();

            Assert.Throws<DomainRuleException>(() =>
                order.ApplyPricing(new OrderPricing(-1m, 0m, 0m, 0m, -1m)));
        }

        [Fact]
        public void ApplyPricing_rejects_a_discount_larger_than_the_subtotal()
        {
            var order = new ShopOrder();

            Assert.Throws<DomainRuleException>(() =>
                order.ApplyPricing(new OrderPricing(50m, 60m, 0m, 0m, -10m)));
        }
    }
}
