import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  productApi,
  productConfigurationApi,
  reviewApi,
  variationApi,
} from '../../api'
import { Container } from '../../components/layout/Container'
import { Gallery } from '../../components/product/Gallery'
import { ProductGrid } from '../../components/product/ProductGrid'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { PageLoader } from '../../components/ui/Spinner'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { Stars } from '../../components/ui/Stars'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { formatMoney } from '../../lib/format'
import type { ProductCard, ProductDetails, ProductItem, Review, VariationWithOptions } from '../../types'

export function ProductPage() {
  const { productId } = useParams()
  const id = Number(productId)
  const navigate = useNavigate()
  const { account } = useAuth()
  const { add, busyItemId } = useCart()

  const [product, setProduct] = useState<ProductDetails | null>(null)
  const [variations, setVariations] = useState<VariationWithOptions[]>([])
  const [related, setRelated] = useState<ProductCard[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [selectedOptions, setSelectedOptions] = useState<number[]>([])
  const [item, setItem] = useState<ProductItem | null>(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openPanel, setOpenPanel] = useState<'details' | 'delivery' | null>('details')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const details = await productApi.details(id)
      setProduct(details)

      const first = details.productItems?.[0] ?? null
      setItem(first)
      setQty(1)

      const [tree, configurations] = await Promise.all([
        variationApi.treeForProduct(id).catch(() => []),
        first ? productConfigurationApi.forItem(first.id).catch(() => []) : Promise.resolve([]),
      ])
      setVariations(tree ?? [])
      setSelectedOptions((configurations ?? []).map((configuration) => configuration.variationOptionId))

      void reviewApi
        .recentForProduct(id, 6)
        .then((list) => setReviews(list ?? []))
        .catch(() => setReviews([]))

      void productApi
        .byCategory(details.categoryId)
        .then((list) => setRelated((list ?? []).filter((entry) => entry.id !== id).slice(0, 4)))
        .catch(() => setRelated([]))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'This product could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  const chooseOption = async (variationId: number, optionId: number) => {
    const next = [...selectedOptions]
    const optionsForVariation = variations
      .find((variation) => variation.variationId === variationId)
      ?.options.map((option) => option.id) ?? []
    const existing = next.findIndex((value) => optionsForVariation.includes(value))
    if (existing >= 0) next.splice(existing, 1)
    next.push(optionId)
    setSelectedOptions(next)

    try {
      const matched = await productConfigurationApi.match(id, next)
      if (matched?.id) setItem(matched)
    } catch {
      // The match endpoint answers 404 for a combination that does not exist: keep the
      // previous item and let the disabled stock state speak for itself.
    }
  }

  const images = useMemo(() => {
    if (!product) return []
    return [item?.productImage ?? product.productItems?.[0]?.productImage, ...product.productItems.map((entry) => entry.productImage)]
      .filter((value): value is string => Boolean(value))
  }, [product, item])

  const rating = useMemo(() => {
    if (reviews.length === 0) return 0
    return reviews.reduce((total, review) => total + review.ratingValue, 0) / reviews.length
  }, [reviews])

  const addToBag = async () => {
    if (!item) return
    if (!account) {
      navigate(`/login?next=${encodeURIComponent(`/product/${id}`)}`)
      return
    }
    await add(item.id, qty)
  }

  if (loading) return <PageLoader label="Loading product" />
  if (error) {
    return (
      <Container className="py-20">
        <ErrorNote message={error} onRetry={load} />
      </Container>
    )
  }
  if (!product) {
    return (
      <Container className="py-20">
        <EmptyState title="This piece is no longer listed" body="It may have sold out or been retired." />
      </Container>
    )
  }

  const inStock = (item?.qtyInStock ?? 0) > 0
  const price = item?.price ?? product.productItems?.[0]?.price ?? 0

  return (
    <div className="pt-6">
      <Container>
        <nav className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-muted">
          <Link to="/shop" className="hover:text-ink">
            Shop
          </Link>
          <span className="text-line-strong">/</span>
          <Link to={`/shop/${product.categoryId}`} className="hover:text-ink">
            {product.categoryName}
          </Link>
          <span className="text-line-strong">/</span>
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <Gallery images={images} alt={product.name} />

          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">{product.categoryName}</p>
            <h1 className="display-lg mt-3">{product.name}</h1>

            <div className="mt-4 flex items-center gap-4">
              <p className="text-[20px] tabular-nums">{formatMoney(price)}</p>
              {reviews.length > 0 && (
                <div className="flex items-center gap-2 text-[12px] text-muted">
                  <Stars value={rating} />
                  <span>
                    {rating.toFixed(1)} · {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-5 text-[14px] leading-relaxed text-ink-soft">{product.description}</p>

            {variations.map((variation) => {
              const selected = selectedOptions.find((value) =>
                variation.options.some((option) => option.id === value),
              )
              return (
                <div key={variation.variationId} className="mt-7">
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted">{variation.variationName}</p>
                    <p className="text-[12px] text-ink">
                      {variation.options.find((option) => option.id === selected)?.value ?? 'Choose'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {variation.options.map((option) => {
                      const isSelected = option.id === selected
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => void chooseOption(variation.variationId, option.id)}
                          className={`border px-4 py-2 text-[12px] transition-colors ${
                            isSelected
                              ? 'border-ink bg-ink text-paper'
                              : 'border-line-strong text-ink-soft hover:border-ink hover:text-ink'
                          }`}
                        >
                          {option.value}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <QuantityStepper
                value={qty}
                onChange={setQty}
                max={Math.max(1, item?.qtyInStock ?? 1)}
                disabled={!inStock}
              />
              <Button
                onClick={() => void addToBag()}
                disabled={!inStock || busyItemId === item?.id}
                className="min-w-44 flex-1"
              >
                {!inStock ? 'Sold out' : busyItemId === item?.id ? 'Adding…' : account ? 'Add to bag' : 'Sign in to buy'}
              </Button>
            </div>

            <p className="mt-3 text-[12px] text-muted">
              {inStock
                ? item && item.qtyInStock <= 3
                  ? `Only ${item.qtyInStock} left in this finish`
                  : 'In stock · dispatched from Cairo within 24 hours'
                : 'This finish is sold out. Choose another, or ask us to notify you.'}
            </p>

            <div className="mt-8 border-t border-line">
              {[
                {
                  key: 'details' as const,
                  title: 'Details and materials',
                  body: 'Made in small runs. Natural materials, finished by hand, so slight variation in colour and grain is expected and part of the piece.',
                },
                {
                  key: 'delivery' as const,
                  title: 'Delivery and returns',
                  body: 'Cairo next day, elsewhere in Egypt in 2–4 days. Free over EGP 2,500. Returns accepted within 30 days, unused and in its packaging.',
                },
              ].map((panel) => (
                <div key={panel.key} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => setOpenPanel(openPanel === panel.key ? null : panel.key)}
                    className="flex w-full items-center justify-between py-4 text-left text-[13px]"
                  >
                    {panel.title}
                    <span className="text-muted">{openPanel === panel.key ? '−' : '+'}</span>
                  </button>
                  {openPanel === panel.key && (
                    <p className="pb-4 text-[13px] leading-relaxed text-muted">{panel.body}</p>
                  )}
                </div>
              ))}
            </div>

            <p className="mt-5 text-[11px] uppercase tracking-[0.12em] text-muted-light">
              SKU {item?.sku ?? '—'}
            </p>
          </div>
        </div>
      </Container>

      {reviews.length > 0 && (
        <section className="mt-20 border-t border-line py-14">
          <Container>
            <div className="mb-8 flex items-end justify-between">
              <h2 className="display-md">What owners say</h2>
              <div className="flex items-center gap-2 text-[12px] text-muted">
                <Stars value={rating} />
                {rating.toFixed(1)} average
              </div>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article key={review.id} className="border-t border-line pt-5">
                  <Stars value={review.ratingValue} />
                  <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{review.comment}</p>
                  <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-muted-light">
                    {review.userName ?? 'Verified owner'}
                  </p>
                </article>
              ))}
            </div>
          </Container>
        </section>
      )}

      {related.length > 0 && (
        <section className="py-16">
          <Container>
            <div className="mb-8 flex items-end justify-between">
              <h2 className="display-md">More in {product.categoryName}</h2>
              <Link to={`/shop/${product.categoryId}`} className="link-underline text-[11px] uppercase tracking-[0.14em]">
                See all
              </Link>
            </div>
            <ProductGrid products={related} />
          </Container>
        </section>
      )}
    </div>
  )
}
