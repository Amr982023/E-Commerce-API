# Order lifecycle and checkout flow

This document records the business rules the API enforces, and what changed from the
January 2026 code.

## Status model

```
Pending ──payment succeeded──> Confirmed ──> Packed ──> Shipped ──> OutForDelivery ──> Delivered
   │                              │            │                                    │
   │                              └──cancel───> Cancelled                            └──> Returned ──> Refunded
   ├──payment failed──> FailedPayment
   ├──customer/admin cancel──> Cancelled
   └──expired (unpaid)──> Cancelled
```

`OrderStatusPolicy` (E-commerce-Core/Domain) is the single source of truth for allowed
transitions. `ShopOrder.ChangeStatus` throws `DomainRuleException`, which the API returns as
409 instead of writing an impossible state.

## Checkout

`POST /api/checkout` (requires `Idempotency-Key`):

1. The cart is loaded from the database. Prices come from `ProductItem.Price`; the client
   never sends an amount.
2. An optional `promotionCode` is looked up, then checked for `IsActive` and its
   `StartDate`/`EndDate` window. Expired, not-yet-started or disabled promotions are
   rejected with 400.
3. The server calculates subtotal, discount (category-scoped when the promotion lists
   categories), shipping (from the chosen `ShippingMethod`) and tax (configured rate on the
   discounted subtotal), then the total. `ShopOrder.ApplyPricing` refuses a breakdown whose
   parts do not add up.
4. Stock is reserved with one conditional UPDATE per line
   (`QtyInStock = QtyInStock - qty WHERE QtyInStock >= qty`) inside the same transaction as
   the order insert. If any line fails, the whole order rolls back and the caller gets 409.
5. The order is created as `Pending`, the cart is cleared, and a payment intent is created
   with the provider. The provider call happens outside the transaction.

## Stock

- Reserved at order creation, while the order is `Pending` (payment in flight).
- Released when the payment fails or is cancelled (webhook), when a customer or admin
  cancels before shipping, and by the expiry sweeper for unpaid orders older than
  `Pricing:PendingOrderExpiryMinutes`.
- `ShopOrder.StockReleasedAt` makes release idempotent, so a double webhook cannot return
  the same units twice.
- `ProductItem`, `ShopOrder` and `ShoppingCartItem` map the `xmin` system column as an
  optimistic concurrency token, and a `DbUpdateConcurrencyException` is returned as 409.

## Payment

- `IPaymentGateway` in Application; `StripePaymentGateway` in Infrastructure is the only
  file that references the Stripe SDK. `Payments:Provider` selects the implementation.
- `POST /api/payment/orders/{id}/intent` is idempotent: the same `Idempotency-Key` returns
  the stored intent, and the key is also sent to Stripe as its own idempotency key.
- `POST /api/payment/webhook` is anonymous but authenticates by signature. Events are
  deduplicated by an atomic `INSERT ... ON CONFLICT DO NOTHING` on `(Provider, EventId)`.
- Succeeded payment moves the order `Pending -> Confirmed` and stamps `PaidAt`.
  Failed/cancelled moves it to `FailedPayment` and releases stock. Refunds move a delivered
  or returned order to `Refunded`.

## What a customer may do after paying

| State | Customer can |
| --- | --- |
| Pending | pay, cancel |
| Confirmed / Processing / Packed | cancel (stock is returned) |
| Shipped / OutForDelivery | nothing but wait; cancellation returns 409 and support must arrange a return |
| Delivered | request a return (admin moves the order) |
| Returned | wait for the refund |
| Cancelled / Refunded | nothing |

## Changes from the January 2026 behaviour

1. **No checkout existed.** Orders could only appear through direct repository writes, so
   there was no pricing, no stock movement and no payment. Added `POST /api/checkout`.
2. **Money was one number.** `OrderTotalCost` was the only amount and callers could set it.
   Now subtotal, discount, shipping, tax, total and currency are stored, and the total is
   computed and validated on the server.
3. **Stock could be oversold.** `DecreaseStockAsync` read the row, subtracted in memory and
   saved, so two concurrent checkouts both succeeded on the last unit. Replaced with a
   conditional UPDATE that the database arbitrates.
4. **Cancelling never returned stock.** Cancel only flipped a status column. It now releases
   the reservation and records `CancelledAt`.
5. **Any status could be written from any status.** `CancelOrderAsync`/`ConfirmOrderAsync`
   set the column directly. Both now go through the transition policy.
6. **Customers could not cancel; admins could cancel anything.** Customers can cancel their
   own order before it ships; admins can still cancel any order the lifecycle allows.
7. **Abandoned checkouts held stock forever.** Added a background sweeper that cancels
   unpaid orders after the configured window, confirms any that were actually paid, and
   purges expired idempotency keys.
8. **Promotions had no coupon or off switch.** Added `Code` (unique when present) and
   `IsActive`, plus window validation at checkout.
9. **Payment methods were mandatory on an order.** Card payments through a gateway have no
   stored instrument, so `ShopOrder.PaymentMethodId` is nullable.
