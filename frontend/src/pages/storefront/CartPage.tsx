import { Link } from 'react-router-dom'
import { Container } from '../../components/layout/Container'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ProductImage } from '../../components/ui/ProductImage'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { Skeleton } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { formatMoney } from '../../lib/format'

export function CartPage() {
  const { account } = useAuth()
  const { cart, count, subtotal, loading, busyItemId, setQty, remove } = useCart()

  if (!account) {
    return (
      <Container className="py-16">
        <EmptyState
          eyebrow="Your bag"
          title="Sign in to see your bag"
          body="Your bag is saved to your account, so it is waiting on every device."
          action={
            <div className="flex gap-3">
              <ButtonLink to="/login?next=/cart">Sign in</ButtonLink>
              <ButtonLink to="/shop" variant="outline">
                Keep shopping
              </ButtonLink>
            </div>
          }
        />
      </Container>
    )
  }

  if (loading && !cart) {
    return (
      <Container className="py-16">
        <Skeleton className="h-6 w-40" />
        <div className="mt-8 space-y-6">
          {[0, 1].map((row) => (
            <div key={row} className="flex gap-5">
              <Skeleton className="h-32 w-24" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    )
  }

  const items = cart?.items ?? []

  if (items.length === 0) {
    return (
      <Container className="py-16">
        <EmptyState
          eyebrow="Your bag"
          title="Your bag is empty"
          body="Pieces you add are kept here until you check out."
          action={<ButtonLink to="/shop">Browse the collection</ButtonLink>}
        />
      </Container>
    )
  }

  return (
    <div className="pt-10">
      <Container>
        <div className="flex items-baseline justify-between border-b border-line pb-6">
          <h1 className="display-lg">Your bag</h1>
          <p className="text-[12px] uppercase tracking-[0.12em] text-muted">
            {count} {count === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        <div className="grid gap-12 pt-8 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.productItemId} className="flex gap-5 py-6 first:pt-0">
                <Link to={`/product/${item.productItemId}`} className="w-24 shrink-0 sm:w-28">
                  <ProductImage src={item.productImage} alt={item.productName ?? 'Product'} ratio="aspect-[4/5]" />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-[14px]">{item.productName ?? `Item ${item.productItemId}`}</h2>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted-light">{item.sku}</p>
                    </div>
                    <p className="shrink-0 text-[14px] tabular-nums">{formatMoney(item.lineTotal)}</p>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <QuantityStepper
                        value={item.qty}
                        size="sm"
                        disabled={busyItemId === item.productItemId}
                        onChange={(next) => void setQty(item.productItemId, next)}
                      />
                      <span className="text-[12px] text-muted">{formatMoney(item.unitPrice)} each</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void remove(item.productItemId)}
                      className="text-[11px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line bg-paper px-6 py-6">
              <h2 className="font-display text-[20px]">Order summary</h2>

              <dl className="mt-5 space-y-3 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd className="text-muted">Chosen at checkout</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">VAT</dt>
                  <dd className="text-muted">Calculated at checkout</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Estimated total</span>
                <span className="text-[18px] tabular-nums">{formatMoney(subtotal)}</span>
              </div>

              <ButtonLink to="/checkout" block className="mt-6">
                Checkout
              </ButtonLink>

              <Link
                to="/shop"
                className="mt-3 block text-center text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
              >
                Continue shopping
              </Link>
            </div>

            <div className="mt-4 space-y-2 px-1 text-[12px] text-muted">
              <p>Free delivery over EGP 2,500.</p>
              <p>Have a code? Enter it at checkout.</p>
            </div>

            {items.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-4"
                onClick={() => items.forEach((item) => void remove(item.productItemId))}
              >
                Empty bag
              </Button>
            )}
          </aside>
        </div>
      </Container>
    </div>
  )
}
