using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Services;
using E_commerce_Application.Pricing;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using E_commerce_Core.Models;

namespace E_commerce_Application.Services
{
    /// <summary>
    /// Owns the stock side of an order. Reservation happens at order creation (the customer's
    /// units are held while the payment is pending) and release happens on cancellation,
    /// failed payment or expiry.
    /// </summary>
    public class StockReservationService : IStockReservationService
    {
        private readonly IUnitOfWork _uow;

        public StockReservationService(IUnitOfWork uow)
        {
            _uow = uow;
        }

        public async Task ReserveAsync(IReadOnlyCollection<PricedLine> lines, CancellationToken cancellationToken = default)
        {
            foreach (var line in lines)
            {
                var reserved = await _uow.ProductItems.TryReserveStockAsync(line.ProductItemId, line.Quantity);
                if (!reserved)
                    throw new ConflictException(
                        $"'{line.Name}' does not have {line.Quantity} unit(s) left in stock. Reduce the quantity or remove it from the cart.");
            }
        }

        public async Task ReleaseForOrderAsync(ShopOrder order, CancellationToken cancellationToken = default)
        {
            if (order.StockReleasedAt is not null)
                return;

            foreach (var line in order.OrderLines ?? Array.Empty<OrderLine>())
                await _uow.ProductItems.ReleaseStockAsync(line.ProductItemId, line.Qty);

            order.StockReleasedAt = DateTime.UtcNow;
        }
    }
}
