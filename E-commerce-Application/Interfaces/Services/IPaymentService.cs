using E_commerce_Application.DTOs.PaymentDTOs;

namespace E_commerce_Application.Interfaces.Services
{
    public interface IPaymentService
    {
        Task<PaymentIntentResponseDto> CreateIntentForOrderAsync(int accountId, int orderId, string idempotencyKey, CancellationToken cancellationToken = default);

        Task<PaymentDto?> GetForOrderAsync(int accountId, int orderId, CancellationToken cancellationToken = default);

        /// <summary>Applies a provider webhook. Safe to call repeatedly with the same event.</summary>
        Task HandleWebhookAsync(string payload, string signatureHeader, CancellationToken cancellationToken = default);
    }
}
