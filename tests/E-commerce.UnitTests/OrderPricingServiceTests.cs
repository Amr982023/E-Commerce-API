using E_commerce_Application.Exceptions;
using E_commerce_Application.Options;
using E_commerce_Application.Pricing;
using E_commerce_Core.Models;
using Microsoft.Extensions.Options;
using Xunit;

namespace E_commerce_UnitTests
{
    public class OrderPricingServiceTests
    {
        private static readonly DateTime Now = new(2026, 2, 1, 12, 0, 0, DateTimeKind.Utc);

        private static OrderPricingService CreateService(decimal taxRatePercent = 14m)
            => new(Options.Create(new PricingOptions { TaxRatePercent = taxRatePercent }));

        private static PricedLine Line(int id, decimal price, int qty, int categoryId = 1)
            => new(id, $"SKU-{id}", categoryId, price, qty);

        [Fact]
        public void Subtotal_shipping_and_tax_are_calculated_on_the_server()
        {
            var service = CreateService(taxRatePercent: 14m);
            var lines = new[] { Line(1, 100m, 2), Line(2, 50m, 1) };

            var pricing = service.Calculate(lines, shippingCost: 25m, promotion: null, nowUtc: Now);

            Assert.Equal(250m, pricing.Subtotal);
            Assert.Equal(0m, pricing.DiscountAmount);
            Assert.Equal(25m, pricing.ShippingCost);
            Assert.Equal(35m, pricing.TaxAmount);
            Assert.Equal(310m, pricing.Total);
        }

        [Fact]
        public void Promotion_discount_is_applied_before_tax()
        {
            var service = CreateService(taxRatePercent: 10m);
            var promotion = new Promotion
            {
                Id = 1,
                Name = "Spring",
                DiscountRate = 20m,
                StartDate = Now.AddDays(-1),
                EndDate = Now.AddDays(1),
                IsActive = true
            };

            var pricing = service.Calculate(new[] { Line(1, 100m, 2) }, 0m, promotion, Now);

            Assert.Equal(200m, pricing.Subtotal);
            Assert.Equal(40m, pricing.DiscountAmount);
            Assert.Equal(16m, pricing.TaxAmount);
            Assert.Equal(176m, pricing.Total);
        }

        [Fact]
        public void Promotion_limited_to_categories_discounts_only_those_lines()
        {
            var service = CreateService(taxRatePercent: 0m);
            var promotion = new Promotion
            {
                Name = "Category 2 only",
                DiscountRate = 50m,
                StartDate = Now.AddDays(-1),
                EndDate = Now.AddDays(1),
                IsActive = true,
                PromotionCategories = new List<PromotionCategory>
                {
                    new() { CategoryId = 2, PromotionId = 1 }
                }
            };

            var pricing = service.Calculate(
                new[] { Line(1, 100m, 1, categoryId: 1), Line(2, 100m, 1, categoryId: 2) },
                0m,
                promotion,
                Now);

            Assert.Equal(200m, pricing.Subtotal);
            Assert.Equal(50m, pricing.DiscountAmount);
            Assert.Equal(150m, pricing.Total);
        }

        [Fact]
        public void Expired_promotion_is_rejected()
        {
            var service = CreateService();
            var promotion = new Promotion
            {
                Name = "Window",
                DiscountRate = 10m,
                StartDate = Now.AddDays(-5),
                EndDate = Now.AddDays(-1),
                IsActive = true
            };

            var error = Assert.Throws<ValidationFailedException>(() => service.Calculate(new[] { Line(1, 10m, 1) }, 0m, promotion, Now));
            Assert.Contains("expired", error.Message);
        }

        [Fact]
        public void Disabled_promotion_is_rejected()
        {
            var service = CreateService();
            var promotion = new Promotion
            {
                Name = "Disabled",
                DiscountRate = 10m,
                StartDate = Now.AddDays(-5),
                EndDate = Now.AddDays(5),
                IsActive = false
            };

            Assert.Throws<ValidationFailedException>(() => service.Calculate(new[] { Line(1, 10m, 1) }, 0m, promotion, Now));
        }

        [Fact]
        public void Promotion_that_has_not_started_is_rejected()
        {
            var service = CreateService();
            var promotion = new Promotion
            {
                Name = "Future",
                DiscountRate = 10m,
                StartDate = Now.AddDays(2),
                EndDate = Now.AddDays(10),
                IsActive = true
            };

            var error = Assert.Throws<ValidationFailedException>(() => service.Calculate(new[] { Line(1, 10m, 1) }, 0m, promotion, Now));
            Assert.Contains("starts on", error.Message);
        }

        [Fact]
        public void Empty_cart_is_rejected()
        {
            var service = CreateService();

            Assert.Throws<ValidationFailedException>(() => service.Calculate(Array.Empty<PricedLine>(), 0m, null, Now));
        }

        [Fact]
        public void Discount_can_never_exceed_the_subtotal()
        {
            var service = CreateService(taxRatePercent: 0m);
            var promotion = new Promotion
            {
                Name = "Everything free",
                DiscountRate = 100m,
                StartDate = Now.AddDays(-1),
                EndDate = Now.AddDays(1),
                IsActive = true
            };

            var pricing = service.Calculate(new[] { Line(1, 40m, 1) }, 10m, promotion, Now);

            Assert.Equal(40m, pricing.DiscountAmount);
            Assert.Equal(10m, pricing.Total);
        }
    }
}
