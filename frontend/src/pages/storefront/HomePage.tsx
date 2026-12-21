import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productCategoryApi } from '../../api'
import { ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/layout/Container'
import { ProductGrid } from '../../components/product/ProductGrid'
import { ProductImage } from '../../components/ui/ProductImage'
import { editorial } from '../../lib/media'
import { loadAllProducts } from '../../lib/catalogue'
import type { CategoryNode, ProductCard } from '../../types'

const categoryImage: Record<string, string> = {
  'Leather Goods': editorial.leather,
  Ceramics: editorial.ceramics,
  Lighting: editorial.lighting,
  Textiles: editorial.textiles,
}

export function HomePage() {
  const [products, setProducts] = useState<ProductCard[]>([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<CategoryNode[]>([])

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    Promise.all([loadAllProducts(), productCategoryApi.tree()])
      .then(([list, tree]) => {
        if (cancelled) return
        setProducts(list)
        setCategories(tree)
      })
      .catch(() => {
        if (!cancelled) setProducts([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // A quiet edit of eight pieces across the four families, not the first eight rows of the table.
  const featuredIds = [1, 15, 13, 21, 7, 16, 23, 4]
  const featured = featuredIds
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is ProductCard => Boolean(product))

  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <div className="relative h-[62vh] min-h-[420px] w-full overflow-hidden sm:h-[72vh] lg:h-[80vh]">
          <img
            src={editorial.hero}
            alt="A quiet living room with a linen sofa and ceramic vessels"
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/15 to-transparent" />
          <Container className="absolute inset-x-0 bottom-0 pb-10 sm:pb-14">
            <div className="max-w-xl text-paper">
              <p className="text-[10px] uppercase tracking-[0.28em] text-paper/80">Winter collection</p>
              <h1 className="display-xl mt-4 text-paper">
                Objects for the
                <br />
                everyday, made
                <br />
                to be kept.
              </h1>
              <p className="mt-5 max-w-md text-[14px] leading-relaxed text-paper/85">
                Leather, stoneware, linen and light. Made in small runs by workshops we visit, in
                materials that age well.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink to="/shop" variant="light">
                  Shop the collection
                </ButtonLink>
                <ButtonLink
                  to="/shop/2"
                  variant="ghost"
                  className="border-paper/40 text-paper hover:border-paper hover:bg-transparent"
                >
                  Explore ceramics
                </ButtonLink>
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* Service strip */}
      <section className="border-b border-line">
        <Container>
          <div className="grid divide-line py-5 text-[11px] uppercase tracking-[0.12em] text-muted sm:grid-cols-3 sm:divide-x">
            <p className="py-2 text-center sm:py-0">Made in small runs</p>
            <p className="py-2 text-center sm:py-0">Delivery in Cairo next day</p>
            <p className="py-2 text-center sm:py-0">30-day returns</p>
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="mb-9 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3">Shop by family</p>
              <h2 className="display-lg">Four materials, one house.</h2>
            </div>
            <Link to="/shop" className="link-underline hidden text-[11px] uppercase tracking-[0.14em] text-ink sm:block">
              All products
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => (
              <Link key={category.id} to={`/shop/${category.id}`} className="group">
                <div className="overflow-hidden">
                  <ProductImage
                    src={categoryImage[category.categoryName] ?? editorial.story}
                    alt={category.categoryName}
                    ratio="aspect-[3/4]"
                    className="transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <h3 className="text-[14px]">{category.categoryName}</h3>
                  <span className="text-[11px] text-muted-light">{category.children?.length ?? 0} lines</span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Selected pieces */}
      <section className="pb-16 sm:pb-20">
        <Container>
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3">Selected</p>
              <h2 className="display-lg">A few things we would keep.</h2>
            </div>
            <Link to="/shop" className="link-underline hidden text-[11px] uppercase tracking-[0.14em] text-ink sm:block">
              See everything
            </Link>
          </div>

          <ProductGrid products={featured} loading={loading && featured.length === 0} />
        </Container>
      </section>

      {/* Story band */}
      <section className="border-y border-line bg-paper-deep">
        <Container>
          <div className="grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-2 lg:gap-16">
            <ProductImage src={editorial.story} alt="A workshop table with tools and clay" ratio="aspect-[4/3]" />
            <div className="max-w-md">
              <p className="eyebrow mb-4">The house</p>
              <h2 className="display-lg">Made by people we know by name.</h2>
              <p className="mt-5 text-[14px] leading-relaxed text-muted">
                Every piece starts in a workshop no bigger than a room. We buy in small runs, pay
                before delivery, and go back for the next one. If something is out of stock it is
                because it is being made.
              </p>
              <div className="mt-7 grid grid-cols-2 gap-6 border-t border-line pt-6 text-[13px]">
                <div>
                  <p className="font-display text-[26px]">4</p>
                  <p className="text-muted">workshops in Cairo and Fayoum</p>
                </div>
                <div>
                  <p className="font-display text-[26px]">100%</p>
                  <p className="text-muted">natural materials, no blends</p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Offer */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 border border-line bg-clay-wash px-6 py-10 sm:flex-row sm:items-center sm:px-10">
            <div>
              <p className="eyebrow mb-2 text-clay-deep">First order</p>
              <h2 className="display-md">10% off with WELCOME10</h2>
              <p className="mt-2 text-[13px] text-ink-soft">
                Enter the code at checkout. Applies to everything, once per account.
              </p>
            </div>
            <ButtonLink to="/shop" variant="accent">
              Start shopping
            </ButtonLink>
          </div>
        </Container>
      </section>
    </div>
  )
}
