import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { orderStatusApi, paymentApi, productItemApi, shopOrderApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { Button } from '../../components/ui/Button'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { PageLoader } from '../../components/ui/Spinner'
import { StatusPill } from '../../components/ui/StatusPill'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, formatMoney } from '../../lib/format'
import { customerCanCancel, orderStatusLabels } from '../../lib/orders'
import type { OrderDetails, OrderStatus, ProductItemDetails } from '../../types'

const timeline = [1, 3, 4, 5, 6, 7]

export function OrderDetailPage() {
  const { orderId } = useParams()
  const { push } = useToast()
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [items, setItems] = useState<Record<number, ProductItemDetails>>({})
  const [paymentState, setPaymentState] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const details = await shopOrderApi.details(Number(orderId))
      setOrder(details)

      const [statusList, payment] = await Promise.all([
        orderStatusApi.all().catch(() => []),
        paymentApi.forOrder(Number(orderId)).catch(() => null),
      ])
      setStatuses(statusList ?? [])
      setPaymentState(payment ? `Payment ${payment.status === 4 ? 'captured' : 'pending'} · ${payment.provider}` : null)

      const lookups = await Promise.all(
        details.lines.map((line) =>
          productItemApi.details(line.productItemId).catch(() => null),
        ),
      )
      const map: Record<number, ProductItemDetails> = {}
      lookups.forEach((item, index) => {
        if (item) map[details.lines[index].productItemId] = item
      })
      setItems(map)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'This order could not be loaded.')
    }
  }, [orderId])

  useEffect(() => {
    void load()
  }, [load])

  const cancelOrder = async () => {
    setBusy(true)
    try {
      await shopOrderApi.cancel(Number(orderId))
      push('Order cancelled', 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'Could not cancel this order.', 'error')
    } finally {
      setBusy(false)
    }
  }

  if (error) {
    return (
      <Container className="py-16">
        <ErrorNote message={error} onRetry={() => void load()} />
      </Container>
    )
  }
  if (!order) return <PageLoader label="Loading order" />

  const statusName = order.statusName ?? statuses.find((status) => status.id === order.orderStatusId)?.status
  const currentIndex = timeline.indexOf(order.orderStatusId)

  return (
    <div className="pt-10">
      <Container>
        <nav className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-muted">
          <Link to="/orders" className="hover:text-ink">
            Orders
          </Link>
          <span className="text-line-strong">/</span>
          <span className="text-ink">#{order.id}</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <h1 className="display-lg">Order #{order.id}</h1>
            <p className="mt-2 text-[13px] text-muted">Placed {formatDateTime(order.orderDate)}</p>
          </div>
          <StatusPill statusId={order.orderStatusId} label={statusName} />
        </div>

        {currentIndex >= 0 && (
          <ol className="mt-8 grid grid-cols-3 gap-4 border border-line bg-paper px-5 py-6 sm:grid-cols-6">
            {timeline.map((step, index) => {
              const reached = currentIndex >= index
              return (
                <li key={step} className="flex flex-col gap-2">
                  <span className={`h-[2px] w-full ${reached ? 'bg-clay' : 'bg-line'}`} />
                  <span className={`text-[11px] uppercase tracking-[0.1em] ${reached ? 'text-ink' : 'text-muted-light'}`}>
                    {orderStatusLabels[step]}
                  </span>
                </li>
              )
            })}
          </ol>
        )}

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="font-display text-[20px]">Items</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {order.lines.map((line) => {
                const item = items[line.productItemId]
                return (
                  <li key={line.productItemId} className="flex items-center gap-4 py-4">
                    {item?.productImage ? (
                      <img src={item.productImage} alt={item.productName} className="h-20 w-16 object-cover" />
                    ) : (
                      <div className="h-20 w-16 bg-sand" />
                    )}
                    <div className="flex-1">
                      <p className="text-[14px]">{item?.productName ?? `Item ${line.productItemId}`}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted-light">
                        {item?.sku ?? '—'} · Qty {line.qty}
                      </p>
                    </div>
                    <p className="text-[14px] tabular-nums">{formatMoney(line.lineTotal, order.currency)}</p>
                  </li>
                )
              })}
            </ul>

            {customerCanCancel(order.orderStatusId) && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button variant="danger" size="sm" disabled={busy} onClick={() => void cancelOrder()}>
                  {busy ? 'Cancelling…' : 'Cancel this order'}
                </Button>
                <p className="text-[12px] text-muted">
                  You can cancel until the parcel leaves the studio. After that, arrange a return.
                </p>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="border border-line bg-paper px-5 py-5">
              <h2 className="font-display text-[18px]">Summary</h2>
              <dl className="mt-4 space-y-2.5 text-[13px]">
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
              {paymentState && <p className="mt-4 text-[12px] text-muted">{paymentState}</p>}
              {order.paidAt && <p className="mt-1 text-[12px] text-muted">Paid {formatDateTime(order.paidAt)}</p>}
            </div>

            <div className="border border-line bg-paper px-5 py-5 text-[13px]">
              <h2 className="font-display text-[18px]">Delivery</h2>
              <p className="mt-3 text-ink-soft">{order.shippingMethodName ?? 'Delivery'}</p>
              <p className="mt-1 text-muted">{order.shippingAddressSummary ?? 'Saved address'}</p>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  )
}
