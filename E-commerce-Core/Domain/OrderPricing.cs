namespace E_commerce_Core.Domain
{
    /// <summary>
    /// Money breakdown of an order. Calculated on the server from catalogue prices,
    /// the shipping method, an optional promotion and the configured tax rate; the client
    /// never supplies an amount.
    /// </summary>
    public sealed record OrderPricing(
        decimal Subtotal,
        decimal DiscountAmount,
        decimal ShippingCost,
        decimal TaxAmount,
        decimal Total);
}
