import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { productApi } from '../../api'
import { Container } from '../../components/layout/Container'
import { ProductGrid } from '../../components/product/ProductGrid'
import { EmptyState } from '../../components/ui/EmptyState'
import type { ProductCard } from '../../types'

export function SearchPage() {
  const [params] = useSearchParams()
  const term = params.get('q') ?? ''
  const [results, setResults] = useState<ProductCard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    if (!term.trim()) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    productApi
      .search(term.trim(), 40)
      .then((list) => {
        if (!cancelled) setResults(list ?? [])
      })
      .catch(() => {
        if (!cancelled) setResults([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [term])

  return (
    <div className="pt-10">
      <Container>
        <p className="eyebrow mb-3">Search</p>
        <h1 className="display-lg">
          {term ? (
            <>
              Results for <span className="italic">“{term}”</span>
            </>
          ) : (
            'Search the collection'
          )}
        </h1>
        <p className="mt-2 text-[13px] text-muted">
          {loading ? 'Searching…' : `${results.length} ${results.length === 1 ? 'piece' : 'pieces'} found`}
        </p>

        <div className="mt-10">
          {!loading && results.length === 0 ? (
            <EmptyState
              eyebrow="No match"
              title={`We could not find “${term}”`}
              body="Try a shorter word, or browse the four families."
              action={
                <Link to="/shop" className="text-[11px] uppercase tracking-[0.14em] text-ink underline underline-offset-4">
                  Browse all products
                </Link>
              }
            />
          ) : (
            <ProductGrid products={results} loading={loading} />
          )}
        </div>
      </Container>
    </div>
  )
}
