using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using E_commerce_Application.DTOs.ShopOrderDTOs;
using E_commerce_Core.Consts;

namespace E_commerce_Application.Interfaces.Services
{
    public interface IShopOrderService
    {
        Task<ShopOrderDetailsDto?> GetOrderWithDetailsAsync(int orderId);

        Task<IEnumerable<ShopOrderSummaryDto>> GetOrdersForAccountAsync(int accountId);
        Task<IEnumerable<ShopOrderSummaryDto>> GetOrdersForAccountPagedAsync(int accountId, int page, int size);
        Task<ShopOrderSummaryDto?> GetLastOrderAsync(int accountId);

        Task<IEnumerable<ShopOrderSummaryDto>> GetOrdersByStatusAsync(enOrderStatus status);
        Task<IEnumerable<ShopOrderSummaryDto>> GetPendingOrdersAsync();
        Task<IEnumerable<ShopOrderSummaryDto>> GetOrdersInRangeAsync(DateTime start, DateTime end);

        /// <summary>
        /// Cancels an order. A customer may cancel only their own order and only before it
        /// ships; an admin may cancel any order the lifecycle allows. Reserved stock is returned.
        /// </summary>
        Task CancelOrderAsync(int orderId, int accountId, bool isAdmin, CancellationToken cancellationToken = default);

        /// <summary>Moves an order to the next fulfilment state, enforcing the lifecycle.</summary>
        Task ChangeStatusAsync(int orderId, enOrderStatus next, CancellationToken cancellationToken = default);

        Task ConfirmOrderAsync(int orderId);
        Task SetShippingMethodAsync(int orderId, int shippingMethodId);
        Task SetPaymentMethodAsync(int orderId, int paymentMethodId);

        Task<decimal> GetTodaySalesAsync();
        Task<decimal> GetAverageOrderValueAsync();
    }

}
