namespace E_commerce_Core.Models
{
    public class Promotion
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }

        /// <summary>Optional coupon code the customer types at checkout.</summary>
        public string? Code { get; set; }

        /// <summary>Percentage taken off the matching lines (10 means 10%).</summary>
        public decimal DiscountRate { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        /// <summary>Lets an admin switch a promotion off without deleting it.</summary>
        public bool IsActive { get; set; } = true;

        public ICollection<PromotionCategory> PromotionCategories { get; set; }

        public bool IsWithinWindow(DateTime nowUtc) => IsActive && StartDate <= nowUtc && EndDate >= nowUtc;
    }
}
