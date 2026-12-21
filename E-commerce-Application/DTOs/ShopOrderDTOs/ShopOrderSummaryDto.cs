namespace E_commerce_Application.DTOs.ShopOrderDTOs
{
    public class ShopOrderSummaryDto
    {
        public int Id { get; set; }

        public int UserId { get; set; }

        public int OrderStatusId { get; set; }
        public string? StatusName { get; set; }

        public decimal OrderTotalCost { get; set; }
        public string Currency { get; set; } = string.Empty;
        public DateTime OrderDate { get; set; }
    }
}
