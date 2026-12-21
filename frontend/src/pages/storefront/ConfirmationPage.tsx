import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { shopOrderApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { ButtonLink } from '../../components/ui/Button'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { PageLoader } from '../../components/ui/Spinner'
import { StatusPill } from '../../components/ui/StatusPill'
import { formatDate, formatMoney } from '../../lib/format'
import type { OrderDetails } from '../../types'

export function ConfirmationPage() {
  const { orderId } = useParams()
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    shopOrderApi
      .details(Number(orderId))
      .then((details) => {
        if (!cancelled) setOrder(details)
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(cause.message)
      })
    return () => {
      cancelled = true
    }
  }, [orderId])

  if (error) {
    return (
      <Container className="py-16">
        <ErrorNote message={error} />
      </Container>
    )
  }
  if (!order) return <PageLoader label="Confirming your order" />

  return (
    <div className="pt-12">
      <Container width="narrow">
        <div className="text-center">
          <p className="eyebrow mb-4">Order #{order.id}</p>
          <h1 className="display-lg">Thank you — your order is confirmed.</h1>
          <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-muted">
            We have sent a confirmation to your email. Pieces leave the studio within one working
            day, and you can follow the order from your account.
          </p>
        </div>

        <div className="mt-10 border border-line bg-paper">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
            <div>
              <p className="text-[13px]">Placed {formatDate(order.orderDate)}</p>
              <p className="text-[12px] text-muted">
                {order.shippingMethodName ?? 'Delivery'} · {order.shippingAddressSummary ?? 'Saved address'}
              </p>
            </div>
            <StatusPill statusId={order.orderStatusId} label={order.statusName ?? undefined} />
          </div>

          <ul className="divide-y divide-line px-6">
            {order.lines.map((line) => (
              <li key={line.productItemId} className="flex items-center justify-between gap-4 py-4 text-[13px]">
                <span className="text-ink-soft">
                  Item {line.productItemId} <span className="text-muted-light">× {line.qty}</span>
                </span>
                <span className="tabular-nums">{formatMoney(line.lineTotal, order.currency)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2.5 border-t border-line px-6 py-5 text-[13px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular-nums">{formatMoney(order.subtotal, order.currency)}</dd>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-clay">
                <dt>Discount</dt>
                <dd className="tabular-nums">−{formatMoney(order.discountAmount, order.currency)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted">Delivery</dt>
              <dd className="tabular-nums">{formatMoney(order.shippingCost, order.currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">VAT</dt>
              <dd className="tabular-nums">{formatMoney(order.taxAmount, order.currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-[15px]">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatMoney(order.orderTotalCost, order.currency)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to={`/orders/${order.id}`}>Track this order</ButtonLink>
          <ButtonLink to="/shop" variant="outline">
            Continue shopping
          </ButtonLink>
        </div>

        <p className="mt-8 text-center text-[12px] text-muted">
          Need to change something?{' '}
          <Link to="/account" className="underline underline-offset-4">
            Contact the studio
          </Link>
        </p>
      </Container>
    </div>
  )
}
