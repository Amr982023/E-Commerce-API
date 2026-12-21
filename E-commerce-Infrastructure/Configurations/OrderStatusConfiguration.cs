using E_commerce_Core.Consts;
using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class OrderStatusConfiguration : IEntityTypeConfiguration<OrderStatus>
    {
        public void Configure(EntityTypeBuilder<OrderStatus> builder)
        {
            builder.HasKey(os => os.Id);
            builder.Property(os => os.Status).IsRequired().HasMaxLength(50);
            builder.HasIndex(os => os.Status).IsUnique();

            builder.HasMany(os => os.ShopOrders)
                   .WithOne(so => so.Status)
                   .HasForeignKey(so => so.OrderStatusId)
                   .OnDelete(DeleteBehavior.Restrict);

            // Reference data: the order lifecycle every other workflow depends on.
            builder.HasData(
                new OrderStatus { Id = (int)enOrderStatus.Pending, Status = nameof(enOrderStatus.Pending) },
                new OrderStatus { Id = (int)enOrderStatus.Processing, Status = nameof(enOrderStatus.Processing) },
                new OrderStatus { Id = (int)enOrderStatus.Confirmed, Status = nameof(enOrderStatus.Confirmed) },
                new OrderStatus { Id = (int)enOrderStatus.Packed, Status = nameof(enOrderStatus.Packed) },
                new OrderStatus { Id = (int)enOrderStatus.Shipped, Status = nameof(enOrderStatus.Shipped) },
                new OrderStatus { Id = (int)enOrderStatus.OutForDelivery, Status = nameof(enOrderStatus.OutForDelivery) },
                new OrderStatus { Id = (int)enOrderStatus.Delivered, Status = nameof(enOrderStatus.Delivered) },
                new OrderStatus { Id = (int)enOrderStatus.Cancelled, Status = nameof(enOrderStatus.Cancelled) },
                new OrderStatus { Id = (int)enOrderStatus.Returned, Status = nameof(enOrderStatus.Returned) },
                new OrderStatus { Id = (int)enOrderStatus.Refunded, Status = nameof(enOrderStatus.Refunded) },
                new OrderStatus { Id = (int)enOrderStatus.FailedPayment, Status = nameof(enOrderStatus.FailedPayment) },
                new OrderStatus { Id = (int)enOrderStatus.OnHold, Status = nameof(enOrderStatus.OnHold) });
        }
    }
}
