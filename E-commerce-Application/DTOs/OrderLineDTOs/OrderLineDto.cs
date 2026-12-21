using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace E_commerce_Application.Dtos.OrderLineDTOs
{
    public class OrderLineDto
    {
        public int ShopOrderId { get; set; }
        public int ProductItemId { get; set; }
        public int Qty { get; set; }
        public decimal Price { get; set; }

        /// <summary>
        /// Price times quantity. Computed, because nothing ever assigned the property and every
        /// order screen received 0 for the line it was showing.
        /// </summary>
        public decimal LineTotal => Math.Round(Price * Qty, 2, MidpointRounding.AwayFromZero);

    }

}
