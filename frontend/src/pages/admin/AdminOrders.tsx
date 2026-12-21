import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderStatusApi, shopOrderApi } from '../../api'
import { StatusPill } from '../../components/ui/StatusPill'
import { Skeleton } from '../../components/ui/Spinner'
import { useCustomerNames } from '../../lib/customers'
import { formatDateTime, formatMoney } from '../../lib/format'
import { orderStatusLabels } from '../../lib/orders'
import type { OrderStatus, OrderSummary } from '../../types'

export function AdminOrders() {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<number | 'all'>('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([shopOrderApi.pending(), orderStatusApi.all()])
      .then(async ([pending, statusList]) => {
        if (cancelled) return
        setStatuses(statusList ?? [])

        // The API lists orders per status and per account; for the console we want one table,
        // so we ask for every status that exists and merge the results.
        const lists = await Promise.all(
          (statusList ?? []).map((status) => shopOrderApi.byStatus(status.id).catch(() => [] as OrderSummary[])),
        )
        const byId = new Map<number, OrderSummary>()
        ;[...(pending ?? []), ...lists.flat()].forEach((order) => byId.set(order.id, order))
        if (!cancelled) {
          setOrders(Array.from(byId.values()).sort((a, b) => +new Date(b.orderDate) - +new Date(a.orderDate)))
        }
      })
      .catch(() => setOrders([]))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const customerNames = useCustomerNames(orders.map((order) => order.userId))

  const visible = useMemo(() => {
    return orders.filter((order) => {
      if (filter !== 'all' && order.orderStatusId !== filter) return false
      if (!query.trim()) return true
      return String(order.id).includes(query.trim()) || String(order.userId).includes(query.trim())
    })
  }, [orders, filter, query])

  const statusName = (id: number, fallback: string | null) =>
    fallback ?? statuses.find((status) => status.id === id)?.status ?? undefined

  if (loading) return <Skeleton className="h-80" />

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Fulfilment</p>
          <h1 className="display-md">Orders</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order or customer id"
            className="border border-line-strong bg-paper px-3 py-2 text-[12px] outline-none focus:border-ink"
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            className="border border-line-strong bg-paper px-3 py-2 text-[12px]"
          >
            <option value="all">All statuses</option>
            {Object.entries(orderStatusLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="mt-6 overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[720px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-line text-[10px] uppercase tracking-[0.1em] text-muted">
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Placed</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((order) => (
              <tr key={order.id} className="hover:bg-paper-deep">
                <td className="px-4 py-3">#{order.id}</td>
                <td className="px-4 py-3 text-muted">{formatDateTime(order.orderDate)}</td>
                <td className="px-4 py-3 text-muted">{customerNames[order.userId] ?? `User ${order.userId}`}</td>
                <td className="px-4 py-3">
                  <StatusPill statusId={order.orderStatusId} label={statusName(order.orderStatusId, order.statusName)} />
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{formatMoney(order.orderTotalCost, order.currency)}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/admin/orders/${order.id}`} className="text-[11px] uppercase tracking-[0.1em] text-muted hover:text-ink">
                    Open
                  </Link>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No orders match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
