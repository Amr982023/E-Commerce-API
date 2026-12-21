/**
 * Keys for checkout and payment intents. The API stores the response per key, so a retry of
 * the same attempt must reuse its key; a new attempt gets a new one.
 */
export function newIdempotencyKey(prefix = 'checkout'): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${random}`
}
