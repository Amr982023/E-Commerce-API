using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class PromotionConfiguration : IEntityTypeConfiguration<Promotion>
    {
        public void Configure(EntityTypeBuilder<Promotion> builder)
        {
            builder.HasKey(p => p.Id);
            builder.Property(p => p.Name).IsRequired().HasMaxLength(100);
            builder.Property(p => p.Description).HasMaxLength(500);
            builder.Property(p => p.Code).HasMaxLength(50);
            builder.Property(p => p.DiscountRate).IsRequired().HasPrecision(5, 2);
            builder.Property(p => p.StartDate).IsRequired();
            builder.Property(p => p.EndDate).IsRequired();
            builder.Property(p => p.IsActive).IsRequired().HasDefaultValue(true);

            // Coupon codes are unique when present; a null code means an automatic promotion.
            builder.HasIndex(p => p.Code).IsUnique().HasFilter("\"Code\" IS NOT NULL");

            // Validity-window lookups.
            builder.HasIndex(p => new { p.IsActive, p.StartDate, p.EndDate });
        }
    }
}
