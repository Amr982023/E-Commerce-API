using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class PaymentConfiguration : IEntityTypeConfiguration<Payment>
    {
        public void Configure(EntityTypeBuilder<Payment> builder)
        {
            builder.HasKey(p => p.Id);
            builder.Property(p => p.Provider).IsRequired().HasMaxLength(50);
            builder.Property(p => p.ProviderPaymentId).HasMaxLength(200);
            builder.Property(p => p.Currency).IsRequired().HasMaxLength(3);
            builder.Property(p => p.Amount).HasPrecision(18, 2);
            builder.Property(p => p.RefundedAmount).HasPrecision(18, 2);
            builder.Property(p => p.FailureReason).HasMaxLength(500);
            builder.Property(p => p.IdempotencyKey).HasMaxLength(200);
            builder.Property(p => p.Status).IsRequired();
            builder.Property(p => p.CreatedAt).IsRequired();
            builder.Property(p => p.UpdatedAt).IsRequired();

            // One payment intent per provider id, and one row per idempotency key per order.
            builder.HasIndex(p => new { p.Provider, p.ProviderPaymentId })
                   .IsUnique()
                   .HasFilter("\"ProviderPaymentId\" IS NOT NULL");
            builder.HasIndex(p => new { p.ShopOrderId, p.IdempotencyKey })
                   .IsUnique()
                   .HasFilter("\"IdempotencyKey\" IS NOT NULL");
            builder.HasIndex(p => new { p.ShopOrderId, p.Status });

            builder.HasOne(p => p.ShopOrder)
                   .WithMany()
                   .HasForeignKey(p => p.ShopOrderId)
                   .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
