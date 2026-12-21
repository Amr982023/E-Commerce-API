import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { productApi, productCategoryApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { ProductGrid } from '../../components/product/ProductGrid'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorNote } from '../../components/ui/ErrorNote'
import { categoryBranchIds, findCategory, flattenCategories, loadAllProducts } from '../../lib/catalogue'
import type { CategoryNode, ProductCard } from '../../types'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'name'

const sorts: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' },
  { value: 'name', label: 'Name' },
]

export function ShopPage() {
  const { categoryId } = useParams()
  const activeCategory = categoryId ? Number(categoryId) : null

  const [tree, setTree] = useState<CategoryNode[]>([])
  const [products, setProducts] = useState<ProductCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setMaxPrice(null)

    productCategoryApi
      .tree()
      .then((nextTree) => {
        if (cancelled) return
        setTree(nextTree)

        if (!activeCategory) return loadAllProducts()
        const branch = categoryBranchIds(nextTree, activeCategory)
        return Promise.all(branch.map((id) => productApi.byCategory(id).catch(() => [] as ProductCard[]))).then(
          (lists) => {
            const byId = new Map<number, ProductCard>()
            lists.flat().forEach((product) => byId.set(product.id, product))
            return Array.from(byId.values())
          },
        )
      })
      .then((list) => {
        if (cancelled) return
        setProducts(list ?? [])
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
  }, [activeCategory])

  const category = activeCategory ? findCategory(tree, activeCategory) : null
  const ceiling = useMemo(
    () => (products.length > 0 ? Math.max(...products.map((product) => product.price)) : 0),
    [products],
  )

  const visible = useMemo(() => {
    let list = [...products]
    if (inStockOnly) list = list.filter((product) => product.qtyInStock > 0)
    if (maxPrice !== null) list = list.filter((product) => product.price <= maxPrice)

    switch (sort) {
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price)
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price)
      case 'name':
        return list.sort((a, b) => a.name.localeCompare(b.name))
      default:
        return list
    }
  }, [products, inStockOnly, maxPrice, sort])

  return (
    <div className="pt-8 sm:pt-10">
      <Container>
        <nav className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-muted">
          <Link to="/" className="hover:text-ink">
            Home
          </Link>
          <span className="text-line-strong">/</span>
          <Link to="/shop" className="hover:text-ink">
            Shop
          </Link>
          {category && (
            <>
              <span className="text-line-strong">/</span>
              <span className="text-ink">{category.categoryName}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="display-lg">{category ? category.categoryName : 'All products'}</h1>
            <p className="mt-2 text-[13px] text-muted">
              {loading ? 'Loading pieces…' : `${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'}`}
            </p>
          </div>

          <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-muted">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="border border-line-strong bg-transparent px-3 py-2 text-[11px] uppercase tracking-[0.1em] text-ink"
            >
              {sorts.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-10 pt-8 lg:grid-cols-[200px_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border-b border-line pb-6">
              <p className="eyebrow mb-3">Families</p>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/shop"
                    className={`text-[13px] transition-colors hover:text-ink ${!activeCategory ? 'text-clay' : 'text-ink-soft'}`}
                  >
                    All products
                  </Link>
                </li>
                {flattenCategories(tree).map((node) => (
                  <li key={node.id} className={node.parentCategoryId ? 'pl-3' : ''}>
                    <Link
                      to={`/shop/${node.id}`}
                      className={`text-[13px] transition-colors hover:text-ink ${
                        activeCategory === node.id ? 'text-clay' : 'text-ink-soft'
                      }`}
                    >
                      {node.categoryName}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-b border-line py-6">
              <p className="eyebrow mb-3">Refine</p>
              <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-ink-soft">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(event) => setInStockOnly(event.target.checked)}
                  className="h-4 w-4 appearance-none border border-line-strong checked:border-ink checked:bg-ink"
                />
                In stock only
              </label>

              {ceiling > 0 && (
                <div className="mt-5">
                  <div className="flex items-baseline justify-between text-[12px] text-muted">
                    <span>Max price</span>
                    <span className="tabular-nums text-ink">
                      {maxPrice === null ? `EGP ${ceiling.toLocaleString()}` : `EGP ${maxPrice.toLocaleString()}`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={ceiling}
                    step={100}
                    value={maxPrice ?? ceiling}
                    onChange={(event) => setMaxPrice(Number(event.target.value))}
                    className="mt-2 w-full accent-clay"
                  />
                </div>
              )}
            </div>
          </aside>

          <div>
            {error && <ErrorNote message={error} />}
            {!error && !loading && visible.length === 0 && (
              <EmptyState
                eyebrow="Nothing here yet"
                title="No pieces match these filters"
                body="Try clearing the price filter or looking at another family."
              />
            )}
            {!error && (loading || visible.length > 0) && (
              <ProductGrid products={visible} loading={loading} columns={3} />
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
