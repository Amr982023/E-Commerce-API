import { Link } from 'react-router-dom'
import type { ProductCard as ProductCardModel } from '../../types'
import { formatPriceRange } from '../../lib/format'
import { ProductImage } from '../ui/ProductImage'

export function ProductCard({ product, eager }: { product: ProductCardModel; eager?: boolean }) {
  const soldOut = product.qtyInStock <= 0

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative">
        <ProductImage
          src={product.productImage}
          alt={product.name}
          eager={eager}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="transition-transform duration-700 group-hover:scale-[1.015]"
        />
        {soldOut && (
          <span className="absolute left-3 top-3 bg-paper/95 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
            Sold out
          </span>
        )}
        {!soldOut && product.qtyInStock <= 3 && (
          <span className="absolute left-3 top-3 bg-paper/95 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-clay">
            Only {product.qtyInStock} left
          </span>
        )}
      </div>

      {/* Two columns at 390px leave ~160px per card, and a price range does not fit beside the
          name there, so the price drops to its own line on narrow screens. */}
      <div className="mt-3.5 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h3 className="text-[14px] font-normal tracking-[-0.005em] text-ink">{product.name}</h3>
        <p className="text-[13px] tabular-nums text-ink-soft sm:shrink-0">
          {formatPriceRange(product.price, product.maxPrice)}
        </p>
      </div>
    </Link>
  )
}
