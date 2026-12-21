using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class IdempotencyEntryConfiguration : IEntityTypeConfiguration<IdempotencyEntry>
    {
        public void Configure(EntityTypeBuilder<IdempotencyEntry> builder)
        {
            builder.HasKey(e => e.Id);
            builder.Property(e => e.Scope).IsRequired().HasMaxLength(200);
            builder.Property(e => e.Key).IsRequired().HasMaxLength(200);
            builder.Property(e => e.RequestHash).IsRequired().HasMaxLength(64);
            builder.Property(e => e.CreatedAt).IsRequired();
            builder.Property(e => e.ExpiresAt).IsRequired();

            builder.HasIndex(e => new { e.Scope, e.Key }).IsUnique();
            builder.HasIndex(e => e.ExpiresAt);
        }
    }
}
