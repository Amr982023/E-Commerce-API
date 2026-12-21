using E_commerce_Core.Interfaces;
using E_commerce_Core.Models;
using E_commerce_Infrastructure.Repositories.Generic;
using Microsoft.EntityFrameworkCore;

namespace E_commerce_Infrastructure.Repositories
{
    public class PaymentRepo : GenericRepository<Payment>, IPayment
    {
        public PaymentRepo(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<Payment?> GetLatestForOrderAsync(int orderId)
        {
            return await _context.Payments
                .AsNoTracking()
                .Where(p => p.ShopOrderId == orderId)
                .OrderByDescending(p => p.CreatedAt)
                .FirstOrDefaultAsync();
        }

        public async Task<Payment?> GetByProviderPaymentIdAsync(string provider, string providerPaymentId)
        {
            return await _context.Payments
                .FirstOrDefaultAsync(p => p.Provider == provider && p.ProviderPaymentId == providerPaymentId);
        }

        public async Task<Payment?> GetByIdempotencyKeyAsync(int orderId, string idempotencyKey)
        {
            return await _context.Payments
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.ShopOrderId == orderId && p.IdempotencyKey == idempotencyKey);
        }
    }
}
