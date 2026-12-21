namespace E_commerce_Application.Options
{
    public class PaymentsOptions
    {
        public const string SectionName = "Payments";

        /// <summary>Registered gateway: "Stripe" or "Paymob".</summary>
        public string Provider { get; set; } = "Stripe";

        /// <summary>ISO currency used for orders and payment intents.</summary>
        public string Currency { get; set; } = "EGP";
    }
}
