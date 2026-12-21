namespace E_commerce_Core.Exceptions
{
    /// <summary>
    /// A business rule was violated (illegal order transition, stock already taken, ...).
    /// The API surfaces it as 409 Conflict rather than 500.
    /// </summary>
    public class DomainRuleException : Exception
    {
        public DomainRuleException(string message) : base(message) { }
    }
}
