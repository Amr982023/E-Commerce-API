namespace E_commerce_Application.Exceptions
{
    /// <summary>
    /// Base class for expected failures. Each carries the HTTP status the API should return,
    /// so controllers stay free of try/catch and the middleware maps them in one place.
    /// </summary>
    public abstract class AppException : Exception
    {
        protected AppException(string message) : base(message) { }
        protected AppException(string message, Exception inner) : base(message, inner) { }

        public abstract int StatusCode { get; }
        public virtual string Title => GetType().Name.Replace("Exception", string.Empty);
    }

    public class NotFoundException : AppException
    {
        public NotFoundException(string message) : base(message) { }
        public override int StatusCode => 404;
    }

    public class ValidationFailedException : AppException
    {
        public ValidationFailedException(string message) : base(message) { }
        public override int StatusCode => 400;
    }

    public class ForbiddenException : AppException
    {
        public ForbiddenException(string message) : base(message) { }
        public override int StatusCode => 403;
    }

    public class UnauthorizedAppException : AppException
    {
        public UnauthorizedAppException(string message) : base(message) { }
        public override int StatusCode => 401;
    }

    /// <summary>Request conflicts with current state, e.g. a stale row version or an illegal order transition.</summary>
    public class ConflictException : AppException
    {
        public ConflictException(string message) : base(message) { }
        public override int StatusCode => 409;
    }

    /// <summary>The payment provider rejected or failed the call. Not the caller's fault.</summary>
    public class PaymentProviderException : AppException
    {
        public PaymentProviderException(string message, Exception? inner = null) : base(message, inner!) { }
        public override int StatusCode => 502;
    }

    /// <summary>Webhook signature did not verify, so the payload is not from the provider.</summary>
    public class PaymentSignatureException : AppException
    {
        public PaymentSignatureException(string message) : base(message) { }
        public override int StatusCode => 400;
    }

    /// <summary>The gateway is not configured (missing keys). A deployment problem, not a user error.</summary>
    public class PaymentConfigurationException : AppException
    {
        public PaymentConfigurationException(string message) : base(message) { }
        public override int StatusCode => 503;
    }
}
