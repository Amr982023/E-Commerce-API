namespace E_commerce_Application.Pricing
{
    /// <summary>One cart line as priced from the catalogue, never from client input.</summary>
    public sealed record PricedLine(
        int ProductItemId,
        string Name,
        int CategoryId,
        decimal UnitPrice,
        int Quantity)
    {
        public decimal LineTotal => UnitPrice * Quantity;
    }
}
