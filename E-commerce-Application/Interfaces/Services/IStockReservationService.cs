using E_commerce_Application.Pricing;
using E_commerce_Core.Models;

namespace E_commerce_Application.Interfaces.Services
{
    public interface IStockReservationService
    {
        /// <summary>Reserves every line or throws <see cref="Exceptions.ConflictException"/>.</summary>
        Task ReserveAsync(IReadOnlyCollection<PricedLine> lines, CancellationToken cancellationToken = default);

        /// <summary>Returns an order's reserved units. Safe to call more than once.</summary>
        Task ReleaseForOrderAsync(ShopOrder order, CancellationToken cancellationToken = default);
    }
}
