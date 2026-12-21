import { http } from './client'
import type { Payment, PaymentIntent } from '../types'

/**
 * PaymentController. createIntent is idempotent per key; the webhook is called by the
 * provider, never by the browser (except against the Simulated gateway, see confirmSimulated).
 */
export const paymentApi = {
  createIntent: (orderId: number, idempotencyKey: string) =>
    http
      .post<PaymentIntent>(`/api/payment/orders/${orderId}/intent`, null, {
        headers: { 'Idempotency-Key': idempotencyKey },
      })
      .then((r) => r.data),

  forOrder: (orderId: number) => http.get<Payment>(`/api/payment/orders/${orderId}`).then((r) => r.data),

  /**
   * Development only: posts a payment event to the normal webhook endpoint, which the
   * Simulated gateway accepts without a signature. Real Stripe payments confirm through
   * Stripe's own webhook and this is never called.
   */
  confirmSimulated: (paymentIntentId: string, outcome: 'Succeeded' | 'Failed') =>
    http
      .post(
        '/api/payment/webhook',
        {
          eventId: `sim_${paymentIntentId}_${outcome.toLowerCase()}`,
          eventType: `simulated.payment_intent.${outcome.toLowerCase()}`,
          paymentIntentId,
          status: outcome,
        },
        { headers: { 'Stripe-Signature': 'simulated' } },
      )
      .then((r) => r.data),
}
