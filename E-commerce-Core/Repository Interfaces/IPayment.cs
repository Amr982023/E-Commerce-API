using E_commerce_Core.Models;

namespace E_commerce_Core.Interfaces
{
    public interface IPayment : IGenericRepository<Payment>
    {
        Task<Payment?> GetLatestForOrderAsync(int orderId);
        Task<Payment?> GetByProviderPaymentIdAsync(string provider, string providerPaymentId);
        Task<Payment?> GetByIdempotencyKeyAsync(int orderId, string idempotencyKey);
    }
}
