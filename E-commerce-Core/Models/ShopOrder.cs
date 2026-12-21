using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using E_commerce_Core.Consts;
using E_commerce_Core.Domain;
using E_commerce_Core.Exceptions;

namespace E_commerce_Core.Models
{
    public class ShopOrder
    {
        public int Id { get; set; }
        public DateTime OrderDate { get; set; }
        public decimal OrderTotalCost { get; set; }

        public int UserId { get; set; }
        public User User { get; set; }

        public int PaymentMethodId { get; set; }
        public PaymentMethod PaymentMethod { get; set; }

        public int ShippingAddressId { get; set; }
        public Address ShippingAddress { get; set; }

        public int ShippingMethodId { get; set; }
        public ShippingMethod ShippingMethod { get; set; }

        public int OrderStatusId { get; set; }
        public OrderStatus Status { get; set; }

        public ICollection<OrderLine> OrderLines { get; set; }

        /// <summary>Moves the order to <paramref name="next"/> if the lifecycle allows it.</summary>
        public void ChangeStatus(enOrderStatus next)
        {
            var current = (enOrderStatus)OrderStatusId;
            if (!OrderStatusPolicy.CanTransition(current, next))
                throw new DomainRuleException($"Order {Id} cannot move from {current} to {next}.");

            OrderStatusId = (int)next;
        }

        public enOrderStatus StatusValue => (enOrderStatus)OrderStatusId;
    }

}
