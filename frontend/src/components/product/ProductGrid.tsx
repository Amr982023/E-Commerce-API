import type { ProductCard as ProductCardModel } from '../../types'
import { ProductCard } from './ProductCard'
import { Skeleton } from '../ui/Spinner'

export function ProductGrid({
  products,
  loading,
  columns = 4,
}: {
  products: ProductCardModel[]
  loading?: boolean
  columns?: 3 | 4
}) {
  const grid =
    columns === 3
      ? 'grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3'
      : 'grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4'

  if (loading) {
    return (
      <div className={grid}>
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="aspect-[4/5] w-full" />
            <div className="mt-3.5 flex justify-between gap-4">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="h-3.5 w-16" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className={grid}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} eager={index < 4} />
      ))}
    </div>
  )
}
