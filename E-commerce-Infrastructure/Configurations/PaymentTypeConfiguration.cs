using PaymentTypeEnum = E_commerce_Core.Consts.PaymentType;
using E_commerce_Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace E_commerce_Infrastructure.Configurations
{
    internal class PaymentTypeConfiguration : IEntityTypeConfiguration<PaymentType>
    {
        public void Configure(EntityTypeBuilder<PaymentType> builder)
        {
            builder.HasKey(pt => pt.Id);
            builder.Property(pt => pt.Type).IsRequired().HasMaxLength(50);
            builder.HasIndex(pt => pt.Type).IsUnique();

            builder.HasMany(pt => pt.PaymentMethods)
                   .WithOne(pm => pm.PaymentType)
                   .HasForeignKey(pm => pm.PaymentTypeId)
                   .OnDelete(DeleteBehavior.Restrict);

            // Reference data. Card payments go through the gateway abstraction; the rest
            // are recorded methods that a seller or admin confirms manually.
            builder.HasData(
                new PaymentType { Id = (int)PaymentTypeEnum.CashOnDelivery, Type = nameof(PaymentTypeEnum.CashOnDelivery) },
                new PaymentType { Id = (int)PaymentTypeEnum.CreditCard, Type = nameof(PaymentTypeEnum.CreditCard) },
                new PaymentType { Id = (int)PaymentTypeEnum.DebitCard, Type = nameof(PaymentTypeEnum.DebitCard) },
                new PaymentType { Id = (int)PaymentTypeEnum.PayPal, Type = nameof(PaymentTypeEnum.PayPal) },
                new PaymentType { Id = (int)PaymentTypeEnum.ApplePay, Type = nameof(PaymentTypeEnum.ApplePay) },
                new PaymentType { Id = (int)PaymentTypeEnum.GooglePay, Type = nameof(PaymentTypeEnum.GooglePay) },
                new PaymentType { Id = (int)PaymentTypeEnum.Wallet, Type = nameof(PaymentTypeEnum.Wallet) },
                new PaymentType { Id = (int)PaymentTypeEnum.BankTransfer, Type = nameof(PaymentTypeEnum.BankTransfer) });
        }
    }
}
