using E_commerce_Core.Consts;

namespace E_commerce_Core.Domain
{
    /// <summary>
    /// Allowed order lifecycle transitions. Real storefronts do not let an order jump from
    /// Delivered back to Pending, or be cancelled after it shipped, so the rule lives in the
    /// domain instead of in each controller action.
    /// </summary>
    public static class OrderStatusPolicy
    {
        private static readonly Dictionary<enOrderStatus, enOrderStatus[]> Allowed = new()
        {
            [enOrderStatus.Pending] = new[] { enOrderStatus.Processing, enOrderStatus.Confirmed, enOrderStatus.FailedPayment, enOrderStatus.Cancelled, enOrderStatus.OnHold },
            [enOrderStatus.OnHold] = new[] { enOrderStatus.Pending, enOrderStatus.Cancelled },
            [enOrderStatus.Processing] = new[] { enOrderStatus.Confirmed, enOrderStatus.Cancelled, enOrderStatus.FailedPayment },
            [enOrderStatus.Confirmed] = new[] { enOrderStatus.Packed, enOrderStatus.Cancelled },
            [enOrderStatus.Packed] = new[] { enOrderStatus.Shipped, enOrderStatus.Cancelled },
            [enOrderStatus.Shipped] = new[] { enOrderStatus.OutForDelivery, enOrderStatus.Returned },
            [enOrderStatus.OutForDelivery] = new[] { enOrderStatus.Delivered, enOrderStatus.Returned },
            [enOrderStatus.Delivered] = new[] { enOrderStatus.Returned, enOrderStatus.Refunded },
            [enOrderStatus.Returned] = new[] { enOrderStatus.Refunded },
            [enOrderStatus.FailedPayment] = new[] { enOrderStatus.Pending, enOrderStatus.Cancelled },
            [enOrderStatus.Cancelled] = Array.Empty<enOrderStatus>(),
            [enOrderStatus.Refunded] = Array.Empty<enOrderStatus>()
        };

        public static bool CanTransition(enOrderStatus from, enOrderStatus to)
            => from == to || (Allowed.TryGetValue(from, out var next) && next.Contains(to));

        /// <summary>States in which the order is paid or being fulfilled.</summary>
        public static bool IsPaid(enOrderStatus status) => status is
            enOrderStatus.Confirmed or enOrderStatus.Processing or enOrderStatus.Packed
            or enOrderStatus.Shipped or enOrderStatus.OutForDelivery or enOrderStatus.Delivered
            or enOrderStatus.Returned or enOrderStatus.Refunded;

        /// <summary>A customer may cancel on their own only before the parcel leaves the warehouse.</summary>
        public static bool CustomerCanCancel(enOrderStatus status) => status is
            enOrderStatus.Pending or enOrderStatus.Processing or enOrderStatus.Confirmed or enOrderStatus.OnHold;

        /// <summary>Stock is held by the order and must be returned when it is cancelled or fails.</summary>
        public static bool HoldsStock(enOrderStatus status) => status is
            enOrderStatus.Pending or enOrderStatus.Processing or enOrderStatus.Confirmed or enOrderStatus.Packed
            or enOrderStatus.OnHold;
    }
}
