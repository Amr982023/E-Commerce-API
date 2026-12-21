using E_commerce_Core.Consts;

namespace E_commerce_Application.DTOs.PaymentDTOs
{
    /// <summary>What the client needs to confirm the payment on the front end.</summary>
    public class PaymentIntentResponseDto
    {
        public int PaymentId { get; set; }
        public int OrderId { get; set; }
        public string Provider { get; set; } = string.Empty;
        public string? PaymentIntentId { get; set; }
        public string? ClientSecret { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = string.Empty;
        public enPaymentStatus Status { get; set; }
    }

    public class PaymentDto
    {
        public int PaymentId { get; set; }
        public int OrderId { get; set; }
        public string Provider { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public decimal RefundedAmount { get; set; }
        public string Currency { get; set; } = string.Empty;
        public enPaymentStatus Status { get; set; }
        public string? FailureReason { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
