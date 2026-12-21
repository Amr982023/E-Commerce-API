namespace E_commerce_Core.Models
{
    /// <summary>
    /// Stored result of a request that carried an Idempotency-Key, so a retry replays the
    /// original response instead of repeating the work (charging a card, creating an order).
    /// </summary>
    public class IdempotencyEntry
    {
        public int Id { get; set; }
        public string Scope { get; set; } = string.Empty;
        public string Key { get; set; } = string.Empty;
        public string RequestHash { get; set; } = string.Empty;
        public int? StatusCode { get; set; }
        public string? ResponseBody { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
    }
}
