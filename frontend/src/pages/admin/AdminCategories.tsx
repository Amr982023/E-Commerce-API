import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productApi, productCategoryApi } from '../../api'
import { Skeleton } from '../../components/ui/Spinner'
import { flattenCategories } from '../../lib/catalogue'
import type { CategoryNode } from '../../types'

export function AdminCategories() {
  const [tree, setTree] = useState<CategoryNode[]>([])
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    productCategoryApi
      .tree()
      .then(async (nextTree) => {
        if (cancelled) return
        setTree(nextTree ?? [])

        const leaves = flattenCategories(nextTree ?? []).filter((node) => (node.children ?? []).length === 0)
        const lists = await Promise.all(leaves.map((leaf) => productApi.byCategory(leaf.id).catch(() => [])))
        const map: Record<number, number> = {}
        leaves.forEach((leaf, index) => {
          map[leaf.id] = lists[index]?.length ?? 0
        })
        if (!cancelled) setCounts(map)
      })
      .catch(() => setTree([]))
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <Skeleton className="h-64" />

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Catalogue</p>
          <h1 className="display-md">Categories</h1>
        </div>
      </header>

      <p className="mt-4 max-w-2xl border border-line bg-paper px-4 py-3 text-[13px] leading-relaxed text-muted">
        The API exposes category reads only: there is no create, rename or delete endpoint for a
        category, so this screen is a view of the tree the storefront and the filters are built
        from. Adding a write endpoint would be a backend change of its own.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tree.map((parent) => (
          <section key={parent.id} className="border border-line bg-paper">
            <header className="border-b border-line px-4 py-3">
              <h2 className="font-display text-[17px]">{parent.categoryName}</h2>
              <p className="text-[11px] uppercase tracking-[0.1em] text-muted">
                {parent.children?.length ?? 0} sub-categories
              </p>
            </header>
            <ul className="divide-y divide-line">
              {(parent.children ?? []).map((child) => (
                <li key={child.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-[13px]">
                  <Link to={`/shop/${child.id}`} className="text-ink-soft hover:text-ink">
                    {child.categoryName}
                  </Link>
                  <span className="text-[12px] tabular-nums text-muted">{counts[child.id] ?? 0}</span>
                </li>
              ))}
              {(parent.children ?? []).length === 0 && (
                <li className="px-4 py-3 text-[12px] text-muted">No sub-categories.</li>
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
