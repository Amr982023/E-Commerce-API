using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using E_commerce_Application.DTOs.ProductItemDTOs;
using E_commerce_Application.DTOs.ReviewDTOs;
using E_commerce_Application.DTOs.ShopOrderDTOs;

namespace E_commerce_Application.DTOs.OrderLineDTOs
{
    public class OrderLineWithDetailsDto
    {
        public int Id { get; set; }

        public int ProductItemId { get; set; }
        public required ProductItemDto ProductItem { get; set; }

        public int ShopOrderId { get; set; }
        public required ShopOrderSummaryDto ShopOrder { get; set; }

        public decimal Price { get; set; }
        public int Qty { get; set; }

        /// <summary>Price times quantity, computed for the same reason as OrderLineDto.</summary>
        public decimal LineTotal => Math.Round(Price * Qty, 2, MidpointRounding.AwayFromZero);

        public List<ReviewDto>? UserReviews { get; set; }
    }

}
