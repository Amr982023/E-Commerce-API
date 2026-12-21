using E_commerce_Core.Consts;

namespace E_commerce_Application.Payments
{
    /// <summary>Provider-neutral request to start a payment.</summary>
    public sealed record PaymentIntentRequest(
        decimal Amount,
        string Currency,
        int OrderId,
        string? CustomerEmail,
        string? Description,
        string IdempotencyKey,
        IReadOnlyDictionary<string, string>? Metadata = null);

    public sealed record PaymentIntentResult(
        string PaymentIntentId,
        string? ClientSecret,
        enPaymentStatus Status,
        decimal Amount,
        string Currency,
        string? FailureReason = null);

    public sealed record RefundRequest(
        string PaymentIntentId,
        decimal? Amount,
        string? Reason,
        string IdempotencyKey);

    public sealed record RefundResult(
        string RefundId,
        enPaymentStatus Status,
        decimal Amount);

    /// <summary>A verified provider event, already mapped onto provider-neutral status.</summary>
    public sealed record PaymentEvent(
        string EventId,
        string EventType,
        string? PaymentIntentId,
        enPaymentStatus Status,
        decimal Amount,
        decimal RefundedAmount,
        string? FailureReason);
}
