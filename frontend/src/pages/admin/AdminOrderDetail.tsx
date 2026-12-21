import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { orderStatusApi, paymentApi, shopOrderApi, userApi } from '../../api'
import { Button } from '../../components/ui/Button'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { Skeleton } from '../../components/ui/Spinner'
import { StatusPill } from '../../components/ui/StatusPill'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, formatMoney } from '../../lib/format'
import { orderStatusLabels, orderTransitions } from '../../lib/orders'
import type { OrderDetails, OrderStatus, StoreUser } from '../../types'

export function AdminOrderDetail() {
  const { orderId } = useParams()
  const { push } = useToast()
  const [order, setOrder] = useState<OrderDetails | null>(null)
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [customer, setCustomer] = useState<StoreUser | null>(null)
  const [paymentLine, setPaymentLine] = useState<string | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const details = await shopOrderApi.details(Number(orderId))
      setOrder(details)
      const [statusList, payment] = await Promise.all([
        orderStatusApi.all().catch(() => []),
        paymentApi.forOrder(Number(orderId)).catch(() => null),
      ])
      setStatuses(statusList ?? [])
      setPaymentLine(
        payment
          ? `${payment.provider} · ${formatMoney(payment.amount, payment.currency)} · status ${payment.status}`
          : null,
      )
      void userApi
        .details(details.userId)
        .then(setCustomer)
        .catch(() => setCustomer(null))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the order.')
    }
  }, [orderId])

  useEffect(() => {
    void load()
  }, [load])

  const moveTo = async (status: number) => {
    setBusy(status)
    try {
      await shopOrderApi.changeStatus(Number(orderId), status)
      push(`Order moved to ${orderStatusLabels[status]}`, 'success')
      await load()
    } catch (cause) {
      push(cause instanceof Error ? cause.message : 'That transition was rejected.', 'error')
    } finally {
      setBusy(null)
    }
  }

  if (error) return <ErrorNote message={error} onRetry={() => void load()} />
  if (!order) return <Skeleton className="h-80" />

  const next = orderTransitions[order.orderStatusId] ?? []
  const statusName = order.statusName ?? statuses.find((status) => status.id === order.orderStatusId)?.status

  return (
    <div>
      <nav className="mb-5 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-muted">
        <Link to="/admin/orders" className="hover:text-ink">
          Orders
        </Link>
        <span className="text-line-strong">/</span>
        <span className="text-ink">#{order.id}</span>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="display-md">Order #{order.id}</h1>
          <p className="mt-2 text-[13px] text-muted">
            Placed {formatDateTime(order.orderDate)} · {order.userFullName ?? customer?.fullName ?? `User ${order.userId}`}
          </p>
        </div>
        <StatusPill statusId={order.orderStatusId} label={statusName} />
      </header>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="border border-line bg-paper">
            <header className="border-b border-line px-5 py-3.5">
              <h2 className="font-display text-[18px]">Items</h2>
            </header>
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-[10px] uppercase tracking-[0.1em] text-muted">
                  <th className="px-5 py-2.5 font-medium">Item</th>
                  <th className="px-5 py-2.5 font-medium">Qty</th>
                  <th className="px-5 py-2.5 text-right font-medium">Unit</th>
                  <th className="px-5 py-2.5 text-right font-medium">Line</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {order.lines.map((line) => (
                  <tr key={line.productItemId}>
                    <td className="px-5 py-3">Item {line.productItemId}</td>
                    <td className="px-5 py-3 text-muted">{line.qty}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatMoney(line.price, order.currency)}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatMoney(line.lineTotal, order.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="space-y-2 border-t border-line px-5 py-4 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{formatMoney(order.subtotal, order.currency)}</dd>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">Discount</dt>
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
              <div className="flex justify-between border-t border-line pt-2 text-[15px]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatMoney(order.orderTotalCost, order.currency)}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-line bg-paper px-5 py-4">
            <h2 className="font-display text-[18px]">Advance the order</h2>
            <p className="mt-1 text-[12px] text-muted">
              Only the transitions the domain allows are offered. The API rejects anything else
              with 409.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {next.length === 0 && <p className="text-[13px] text-muted">This order is in a final state.</p>}
              {next.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant={status === 8 || status === 11 ? 'danger' : 'outline'}
                  disabled={busy !== null}
                  onClick={() => void moveTo(status)}
                >
                  {busy === status ? 'Saving…' : `→ ${orderStatusLabels[status]}`}
                </Button>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="border border-line bg-paper px-5 py-4 text-[13px]">
            <h2 className="font-display text-[18px]">Customer</h2>
            <p className="mt-3 text-ink">{customer?.fullName ?? order.userFullName ?? `User ${order.userId}`}</p>
            {customer && (
              <>
                <p className="mt-1 text-muted">{customer.email}</p>
                <p className="text-muted">{customer.phone}</p>
              </>
            )}
            <p className="mt-3 text-[12px] text-muted-light">User id {order.userId}</p>
          </section>

          <section className="border border-line bg-paper px-5 py-4 text-[13px]">
            <h2 className="font-display text-[18px]">Delivery and payment</h2>
            <p className="mt-3 text-ink-soft">{order.shippingMethodName ?? 'Delivery'}</p>
            <p className="text-muted">{order.shippingAddressSummary ?? 'Saved address'}</p>
            <p className="mt-3 text-muted">{paymentLine ?? 'No payment recorded'}</p>
            {order.paidAt && <p className="text-muted">Paid {formatDateTime(order.paidAt)}</p>}
          </section>
        </aside>
      </div>
    </div>
  )
}
