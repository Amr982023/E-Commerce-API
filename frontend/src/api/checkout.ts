import { http } from './client'
import type { CheckoutQuote, CheckoutRequest, CheckoutResult } from '../types'

/**
 * CheckoutController. Both calls require an Idempotency-Key header: the same key with the
 * same body returns the stored response instead of charging or ordering twice.
 */
export const checkoutApi = {
  quote: (body: CheckoutRequest) =>
    http.post<CheckoutQuote>('/api/checkout/quote', body).then((r) => r.data),

  place: (body: CheckoutRequest, idempotencyKey: string) =>
    http
      .post<CheckoutResult>('/api/checkout', body, { headers: { 'Idempotency-Key': idempotencyKey } })
      .then((r) => r.data),
}
