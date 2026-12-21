import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderStatusApi, shopOrderApi } from '../../api'
import { StatusPill } from '../../components/ui/StatusPill'
import { Skeleton } from '../../components/ui/Spinner'
import { loadAllProducts } from '../../lib/catalogue'
import { useCustomerNames } from '../../lib/customers'
import { formatMoney, relativeDate } from '../../lib/format'
import type { OrderStatus, OrderSummary, ProductCard } from '../../types'

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border border-line bg-paper px-5 py-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-display text-[30px] leading-none tabular-nums">{value}</p>
      {hint && <p className="mt-2 text-[12px] text-muted">{hint}</p>}
    </div>
  )
}

export function AdminDashboard() {
  const [sales, setSales] = useState<number | null>(null)
  const [average, setAverage] = useState<number | null>(null)
  const [pending, setPending] = useState<OrderSummary[]>([])
  const [recent, setRecent] = useState<OrderSummary[]>([])
  const [statuses, setStatuses] = useState<OrderStatus[]>([])
  const [products, setProducts] = useState<ProductCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      shopOrderApi.todaySales().catch(() => 0),
      shopOrderApi.averageOrderValue().catch(() => 0),
      shopOrderApi.pending().catch(() => []),
      shopOrderApi.byStatus(7).catch(() => []),
      orderStatusApi.all().catch(() => []),
      loadAllProducts().catch(() => []),
    ])
      .then(([todaySales, averageValue, pendingOrders, delivered, statusList, catalogue]) => {
        if (cancelled) return
        setSales(todaySales ?? 0)
        setAverage(averageValue ?? 0)
        setPending(pendingOrders ?? [])
        setStatuses(statusList ?? [])
        setProducts(catalogue ?? [])
        setRecent(
          (delivered ?? [])
            .slice()
            .sort((a, b) => +new Date(b.orderDate) - +new Date(a.orderDate))
            .slice(0, 6),
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const customerNames = useCustomerNames(recent.map((order) => order.userId))

  const lowStock = products.filter((product) => product.qtyInStock > 0 && product.qtyInStock <= 5).slice(0, 6)
  const soldOut = products.filter((product) => product.qtyInStock <= 0)
  const statusName = (id: number) => statuses.find((status) => status.id === id)?.status ?? undefined

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-52" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Overview</p>
          <h1 className="display-md">Today at the studio</h1>
        </div>
        <Link to="/admin/orders" className="text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink">
          All orders →
        </Link>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sales today" value={formatMoney(sales ?? 0)} hint="Confirmed and paid" />
        <Stat label="Average order" value={formatMoney(average ?? 0)} hint="Across all orders" />
        <Stat label="Awaiting payment" value={String(pending.length)} hint="Expire after 30 minutes" />
        <Stat
          label="Catalogue"
          value={String(products.length)}
          hint={`${soldOut.length} sold out · ${lowStock.length} low stock`}
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="border border-line bg-paper">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-[18px]">Awaiting payment</h2>
            <span className="text-[11px] uppercase tracking-[0.1em] text-muted">{pending.length}</span>
          </header>
          {pending.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-muted">No orders are waiting on payment.</p>
          ) : (
            <ul className="divide-y divide-line">
              {pending.slice(0, 6).map((order) => (
                <li key={order.id}>
                  <Link to={`/admin/orders/${order.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 text-[13px] hover:bg-paper-deep">
                    <span>#{order.id}</span>
                    <span className="text-muted">{relativeDate(order.orderDate)}</span>
                    <StatusPill statusId={order.orderStatusId} label={statusName(order.orderStatusId)} />
                    <span className="tabular-nums">{formatMoney(order.orderTotalCost, order.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-line bg-paper">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-[18px]">Low stock</h2>
            <Link to="/admin/products" className="text-[11px] uppercase tracking-[0.1em] text-muted hover:text-ink">
              Manage
            </Link>
          </header>
          {lowStock.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-muted">Everything is comfortably stocked.</p>
          ) : (
            <ul className="divide-y divide-line">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-[13px]">
                  <span>{product.name}</span>
                  <span className="text-clay tabular-nums">{product.qtyInStock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 border border-line bg-paper">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-[18px]">Recently delivered</h2>
          <span className="text-[11px] uppercase tracking-[0.1em] text-muted">Last 6</span>
        </header>
        {recent.length === 0 ? (
          <p className="px-5 py-8 text-[13px] text-muted">No delivered orders yet.</p>
        ) : (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-2.5 font-medium">Order</th>
                <th className="px-5 py-2.5 font-medium">Customer</th>
                <th className="px-5 py-2.5 font-medium">Date</th>
                <th className="px-5 py-2.5 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recent.map((order) => (
                <tr key={order.id} className="hover:bg-paper-deep">
                  <td className="px-5 py-3">
                    <Link to={`/admin/orders/${order.id}`} className="underline-offset-4 hover:underline">
                      #{order.id}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-muted">{customerNames[order.userId] ?? `User ${order.userId}`}</td>
                  <td className="px-5 py-3 text-muted">{relativeDate(order.orderDate)}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatMoney(order.orderTotalCost, order.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
