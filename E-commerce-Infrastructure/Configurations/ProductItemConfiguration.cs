using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class ProductItemConfiguration : IEntityTypeConfiguration<ProductItem>
    {
        public void Configure(EntityTypeBuilder<ProductItem> builder)
        {
            builder.HasKey(pi => pi.Id);
            // Optimistic concurrency on the row's xmin system column.
            builder.Property<uint>("xmin").IsRowVersion();
            builder.Property(pi => pi.SKU).IsRequired().HasMaxLength(50);
            builder.HasIndex(pi => pi.SKU).IsUnique();
            builder.Property(pi => pi.ProductImage).HasMaxLength(200);
            builder.Property(pi => pi.Price).IsRequired().HasPrecision(18, 2);
            builder.Property(pi => pi.QtyInStock).IsRequired();
            builder.Property(pi => pi.ProductId).IsRequired();
            builder.HasIndex(pi => pi.ProductId);

            builder.HasOne(pi => pi.Product)
                   .WithMany(p => p.ProductItems)
                   .HasForeignKey(pi => pi.ProductId)
                   .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(pi => pi.CartItems)
                     .WithOne(ci => ci.ProductItem)
                     .HasForeignKey(ci => ci.ProductItemId)
                     .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(pi => pi.OrderLines)
                        .WithOne(ol => ol.ProductItem)
                        .HasForeignKey(ol => ol.ProductItemId)
                        .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
