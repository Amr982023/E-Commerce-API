using System.ComponentModel.DataAnnotations;
using E_commerce_Application.DTOs.PaymentDTOs;
using E_commerce_Core.Consts;

namespace E_commerce_Application.DTOs.CheckoutDTOs
{
    public class CheckoutRequestDto
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int ShippingAddressId { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int ShippingMethodId { get; set; }

        /// <summary>Optional: only for saved/manual payment instruments. Card payments use the gateway.</summary>
        public int? PaymentMethodId { get; set; }

        /// <summary>Optional coupon code.</summary>
        [MaxLength(50)]
        public string? PromotionCode { get; set; }
    }

    /// <summary>
    /// What the cart would cost with a given shipping method and coupon, without reserving
    /// stock or creating an order. The checkout page shows these numbers before payment.
    /// </summary>
    public class CheckoutQuoteDto
    {
        public decimal Subtotal { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal ShippingCost { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal Total { get; set; }
        public string Currency { get; set; } = string.Empty;
        public string? PromotionCode { get; set; }
        public string? PromotionName { get; set; }
        public int LineCount { get; set; }
    }

    public class CheckoutResultDto
    {
        public int OrderId { get; set; }
        public enOrderStatus Status { get; set; }
        public decimal Subtotal { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal ShippingCost { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal Total { get; set; }
        public string Currency { get; set; } = string.Empty;
        public PaymentIntentResponseDto? Payment { get; set; }
        public bool Replayed { get; set; }
    }
}
