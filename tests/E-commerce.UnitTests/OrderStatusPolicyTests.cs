using E_commerce_Core.Consts;
using E_commerce_Core.Domain;
using E_commerce_Core.Exceptions;
using E_commerce_Core.Models;
using Xunit;

namespace E_commerce_UnitTests
{
    public class OrderStatusPolicyTests
    {
        [Theory]
        [InlineData(enOrderStatus.Pending, enOrderStatus.Confirmed)]
        [InlineData(enOrderStatus.Pending, enOrderStatus.Cancelled)]
        [InlineData(enOrderStatus.Pending, enOrderStatus.FailedPayment)]
        [InlineData(enOrderStatus.Confirmed, enOrderStatus.Packed)]
        [InlineData(enOrderStatus.Packed, enOrderStatus.Shipped)]
        [InlineData(enOrderStatus.Shipped, enOrderStatus.OutForDelivery)]
        [InlineData(enOrderStatus.OutForDelivery, enOrderStatus.Delivered)]
        [InlineData(enOrderStatus.Delivered, enOrderStatus.Returned)]
        [InlineData(enOrderStatus.Returned, enOrderStatus.Refunded)]
        public void Allowed_transitions_are_permitted(enOrderStatus from, enOrderStatus to)
        {
            Assert.True(OrderStatusPolicy.CanTransition(from, to));
        }

        [Theory]
        [InlineData(enOrderStatus.Delivered, enOrderStatus.Pending)]
        [InlineData(enOrderStatus.Shipped, enOrderStatus.Cancelled)]
        [InlineData(enOrderStatus.Cancelled, enOrderStatus.Confirmed)]
        [InlineData(enOrderStatus.Refunded, enOrderStatus.Processing)]
        [InlineData(enOrderStatus.Pending, enOrderStatus.Delivered)]
        public void Illegal_transitions_are_rejected(enOrderStatus from, enOrderStatus to)
        {
            Assert.False(OrderStatusPolicy.CanTransition(from, to));
        }

        [Fact]
        public void Customer_can_cancel_only_before_the_parcel_ships()
        {
            Assert.True(OrderStatusPolicy.CustomerCanCancel(enOrderStatus.Pending));
            Assert.True(OrderStatusPolicy.CustomerCanCancel(enOrderStatus.Confirmed));
            Assert.False(OrderStatusPolicy.CustomerCanCancel(enOrderStatus.Shipped));
            Assert.False(OrderStatusPolicy.CustomerCanCancel(enOrderStatus.Delivered));
        }

        [Fact]
        public void Stock_is_held_until_the_parcel_ships()
        {
            Assert.True(OrderStatusPolicy.HoldsStock(enOrderStatus.Pending));
            Assert.True(OrderStatusPolicy.HoldsStock(enOrderStatus.Packed));
            Assert.False(OrderStatusPolicy.HoldsStock(enOrderStatus.Shipped));
            Assert.False(OrderStatusPolicy.HoldsStock(enOrderStatus.Cancelled));
        }

        [Fact]
        public void ChangeStatus_throws_when_the_transition_is_not_allowed()
        {
            var order = new ShopOrder { Id = 7, OrderStatusId = (int)enOrderStatus.Delivered };

            var error = Assert.Throws<DomainRuleException>(() => order.ChangeStatus(enOrderStatus.Pending));

            Assert.Contains("cannot move from Delivered to Pending", error.Message);
            Assert.Equal((int)enOrderStatus.Delivered, order.OrderStatusId);
        }
    }
}
