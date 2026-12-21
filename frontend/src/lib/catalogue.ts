import { productApi, productCategoryApi } from '../api'
import type { CategoryNode, ProductCard } from '../types'

export function flattenCategories(tree: CategoryNode[]): CategoryNode[] {
  const flat: CategoryNode[] = []
  const walk = (nodes: CategoryNode[]) => {
    for (const node of nodes) {
      flat.push(node)
      walk(node.children ?? [])
    }
  }
  walk(tree)
  return flat
}

export function findCategory(tree: CategoryNode[], id: number): CategoryNode | null {
  return flattenCategories(tree).find((node) => node.id === id) ?? null
}

/** A category and everything under it: a parent page should show its children's products too. */
export function categoryBranchIds(tree: CategoryNode[], id: number): number[] {
  const node = findCategory(tree, id)
  if (!node) return [id]
  return [node.id, ...flattenCategories(node.children ?? []).map((child) => child.id)]
}

/**
 * The API exposes products per category rather than one paged catalogue, so "everything" is
 * the union of the leaf categories, fetched once and deduplicated by id.
 */
export async function loadAllProducts(): Promise<ProductCard[]> {
  const tree = await productCategoryApi.tree()
  const leaves = flattenCategories(tree).filter((node) => (node.children ?? []).length === 0)
  const targets = leaves.length > 0 ? leaves : flattenCategories(tree)

  const lists = await Promise.all(
    targets.map((category) => productApi.byCategory(category.id).catch(() => [] as ProductCard[])),
  )

  const byId = new Map<number, ProductCard>()
  for (const list of lists) {
    for (const product of list) byId.set(product.id, product)
  }

  return Array.from(byId.values()).sort((a, b) => a.id - b.id)
}

export function priceBounds(products: ProductCard[]): [number, number] {
  if (products.length === 0) return [0, 0]
  const prices = products.map((product) => product.price)
  return [Math.min(...prices), Math.max(...prices)]
}
