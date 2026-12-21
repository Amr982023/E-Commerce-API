using E_commerce_Application.DTOs.CheckoutDTOs;

namespace E_commerce_Application.Interfaces.Services
{
    public interface ICheckoutService
    {
        /// <summary>
        /// Turns the cart into an order: prices it on the server, reserves stock atomically,
        /// records the order and starts the payment. Repeating the call with the same
        /// idempotency key returns the same order instead of creating a second one.
        /// </summary>
        Task<CheckoutResultDto> CreateOrderAsync(int accountId, CheckoutRequestDto request, string idempotencyKey, CancellationToken cancellationToken = default);
    }
}
