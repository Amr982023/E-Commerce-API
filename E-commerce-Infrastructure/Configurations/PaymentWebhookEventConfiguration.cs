using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class PaymentWebhookEventConfiguration : IEntityTypeConfiguration<PaymentWebhookEvent>
    {
        public void Configure(EntityTypeBuilder<PaymentWebhookEvent> builder)
        {
            builder.HasKey(e => e.Id);
            builder.Property(e => e.Provider).IsRequired().HasMaxLength(50);
            builder.Property(e => e.EventId).IsRequired().HasMaxLength(200);
            builder.Property(e => e.EventType).IsRequired().HasMaxLength(100);
            builder.Property(e => e.ReceivedAt).IsRequired();

            builder.HasIndex(e => new { e.Provider, e.EventId }).IsUnique();
        }
    }
}
