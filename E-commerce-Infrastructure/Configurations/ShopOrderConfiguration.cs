using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class ShopOrderConfiguration : IEntityTypeConfiguration<ShopOrder>
    {
        public void Configure(EntityTypeBuilder<ShopOrder> builder)
        {
            builder.HasKey(so => so.Id);
            builder.Property(so => so.OrderDate).IsRequired();

            builder.Property(so => so.OrderTotalCost).IsRequired().HasPrecision(18, 2);
            builder.Property(so => so.Subtotal).IsRequired().HasPrecision(18, 2);
            builder.Property(so => so.DiscountAmount).IsRequired().HasPrecision(18, 2);
            builder.Property(so => so.ShippingCost).IsRequired().HasPrecision(18, 2);
            builder.Property(so => so.TaxAmount).IsRequired().HasPrecision(18, 2);
            builder.Property(so => so.Currency).IsRequired().HasMaxLength(3);
            builder.Property(so => so.IdempotencyKey).HasMaxLength(200);

            builder.Property(so => so.UserId).IsRequired();
            builder.HasIndex(so => so.UserId);

            // Nullable: gateway payments have no stored instrument row.
            builder.Property(so => so.PaymentMethodId).IsRequired(false);
            builder.HasIndex(so => so.PaymentMethodId);

            builder.Property(so => so.ShippingAddressId).IsRequired();
            builder.HasIndex(so => so.ShippingAddressId);
            builder.Property(so => so.ShippingMethodId).IsRequired();
            builder.HasIndex(so => so.ShippingMethodId);
            builder.Property(so => so.OrderStatusId).IsRequired();
            builder.HasIndex(so => so.OrderStatusId);

            // One order per idempotency key per customer, enforced by the database.
            builder.HasIndex(so => new { so.UserId, so.IdempotencyKey })
                   .IsUnique()
                   .HasFilter("\"IdempotencyKey\" IS NOT NULL");

            // Expiry sweeper query: pending orders by date.
            builder.HasIndex(so => new { so.OrderStatusId, so.OrderDate });

            builder.HasOne(so => so.User)
                   .WithMany(u => u.Orders)
                   .HasForeignKey(so => so.UserId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(so => so.PaymentMethod)
                     .WithMany(pm => pm.ShopOrders)
                     .HasForeignKey(so => so.PaymentMethodId)
                     .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(so => so.ShippingAddress)
                        .WithMany(a => a.Orders)
                        .HasForeignKey(so => so.ShippingAddressId)
                        .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(so => so.ShippingMethod)
                            .WithMany(sm => sm.ShopOrders)
                            .HasForeignKey(so => so.ShippingMethodId)
                            .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(so => so.Status)
                             .WithMany(os => os.ShopOrders)
                             .HasForeignKey(so => so.OrderStatusId)
                             .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(so => so.Promotion)
                             .WithMany()
                             .HasForeignKey(so => so.PromotionId)
                             .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(so => so.OrderLines)
                                .WithOne(ol => ol.ShopOrder)
                                .HasForeignKey(ol => ol.ShopOrderId)
                                .OnDelete(DeleteBehavior.Restrict);

            // Optimistic concurrency through the xmin system column (Postgres has no rowversion).
            builder.Property<uint>("xmin").IsRowVersion();
        }
    }
}
