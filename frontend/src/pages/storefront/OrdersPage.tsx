import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderStatusApi, shopOrderApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { PageLoader } from '../../components/ui/Spinner'
import { StatusPill } from '../../components/ui/StatusPill'
import { useAuth } from '../../context/AuthContext'
import { formatMoney, relativeDate } from '../../lib/format'
import type { OrderStatus, OrderSummary } from '../../types'

export function OrdersPage() {
  const { account } = useAuth()
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!account) return
    let cancelled = false
    Promise.all([shopOrderApi.forAccount(account.id), orderStatusApi.all()])
      .then(([list, statusList]) => {
        if (cancelled) return
        setOrders((list ?? []).slice().sort((a, b) => +new Date(b.orderDate) - +new Date(a.orderDate)))
        setStatuses(statusList ?? [])
      })
      .catch((cause: Error) => {
        if (!cancelled) setError(cause.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [account])

  const statusName = (statusId: number, fallback: string | null) =>
    fallback ?? statuses.find((status) => status.id === statusId)?.status ?? undefined

  if (loading) return <PageLoader label="Loading orders" />

  return (
    <div className="pt-10">
      <Container>
        <div className="flex items-baseline justify-between border-b border-line pb-6">
          <h1 className="display-lg">Orders</h1>
          <p className="text-[12px] uppercase tracking-[0.12em] text-muted">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorNote message={error} />
          </div>
        )}

        {!error && orders.length === 0 && (
          <div className="mt-10">
            <EmptyState
              eyebrow="Nothing yet"
              title="No orders on this account"
              body="When you place an order it will appear here with its delivery status."
              action={<ButtonLink to="/shop">Browse the collection</ButtonLink>}
            />
          </div>
        )}

        {orders.length > 0 && (
          <ul className="mt-2 divide-y divide-line">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  to={`/orders/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 py-5 transition-colors hover:bg-paper-deep"
                >
                  <div className="flex min-w-40 flex-col gap-1">
                    <span className="text-[14px]">Order #{order.id}</span>
                    <span className="text-[12px] text-muted">{relativeDate(order.orderDate)}</span>
                  </div>
                  <StatusPill statusId={order.orderStatusId} label={statusName(order.orderStatusId, order.statusName)} />
                  <span className="text-[14px] tabular-nums">{formatMoney(order.orderTotalCost, order.currency)}</span>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-muted">View →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </div>
  )
}
