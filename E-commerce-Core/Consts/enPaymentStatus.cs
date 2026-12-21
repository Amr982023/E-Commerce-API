namespace E_commerce_Core.Consts
{
    /// <summary>
    /// Provider-neutral payment state. Gateway-specific statuses are mapped onto these
    /// values so business logic never depends on Stripe (or Paymob) vocabulary.
    /// </summary>
    public enum enPaymentStatus
    {
        Pending = 1,
        RequiresAction = 2,
        Processing = 3,
        Succeeded = 4,
        Failed = 5,
        Cancelled = 6,
        Refunded = 7,
        PartiallyRefunded = 8
    }
}
