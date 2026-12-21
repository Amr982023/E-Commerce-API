# What changed in the business flow (read this first)

Nine things about how the store behaves are different now. Money and order-state semantics
changed, so review these before shipping.

1. **There is a checkout.** Before, no code path turned a cart into an order; orders could only
   be inserted directly. `POST /api/checkout` now prices the cart, reserves stock, creates the
   order as `Pending` and starts the payment in one call.

2. **Prices are calculated on the server, never sent by the client.** Before, `OrderTotalCost`
   was a single number a caller could set. The order now stores subtotal, discount, shipping,
   tax, total and currency, and the domain rejects a total that does not equal its parts.
   Tax is a configured rate (`Pricing:TaxRatePercent`, 0 by default, 14 for Egypt) applied to
   the discounted goods subtotal; shipping is not taxed.

3. **Stock is reserved at checkout, not at payment.** Two buyers can no longer take the last
   unit: the decrement is a conditional UPDATE the database arbitrates, and the loser gets 409
   instead of an order. Reserved stock is returned when the payment fails, when the order is
   cancelled before shipping, or when an unpaid order expires
   (`Pricing:PendingOrderExpiryMinutes`, default 30).

4. **Unpaid orders no longer sit forever.** A background sweeper cancels expired pending orders
   and returns their stock. If it finds a pending order whose payment actually succeeded (a
   missed webhook), it confirms the order instead of cancelling it.

5. **Order states are enforced.** `Pending -> Confirmed -> Packed -> Shipped -> OutForDelivery
   -> Delivered`, with `Cancelled`, `FailedPayment`, `Returned` and `Refunded` where the rules
   allow them. Any other move is 409. Before, any status could be written from any status.

6. **Customers can cancel their own order before it ships.** Before, only admins could cancel.
   A customer cancelling after `Shipped` gets 409 and is told to arrange a return; only an admin
   can move `Delivered -> Returned -> Refunded`.

7. **Payments are real.** Stripe sits behind `IPaymentGateway`, so Paymob later is a new class
   plus a configuration value. Payment attempts are recorded, the webhook is signature-verified
   and deduplicated, and `PaidAt` is stamped when the order is confirmed.

8. **Retries cannot double-charge or double-order.** Checkout and payment-intent endpoints
   require an `Idempotency-Key`. The same key returns the stored response, a different payload
   under the same key is 409, and the key is forwarded to Stripe as its own idempotency key.
   The order table also has a unique `(UserId, IdempotencyKey)` index.

9. **Promotions got a coupon code and an off switch.** `Promotion.Code` (unique when present)
   is what the customer types at checkout; `IsActive` lets you disable one without deleting it;
   expired and not-yet-started codes are rejected with a message saying why.

Two smaller behaviour changes worth knowing:

- `ShopOrder.PaymentMethodId` is nullable now: a card paid through a gateway has no stored
  instrument, so orders created by checkout do not point at a `PaymentMethod` row.
- Account endpoints enforce ownership: a customer can only read or edit their own account, and
  only an admin can change a role. Before, any logged-in user could read another account's
  addresses and masked payment methods, or change their password by id.
