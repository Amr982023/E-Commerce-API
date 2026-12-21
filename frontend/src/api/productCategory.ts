import { http } from './client'
import type { Category, CategoryNode } from '../types'

export const productCategoryApi = {
  tree: () => http.get<CategoryNode[]>('/api/productcategory/tree').then((r) => r.data),

  parents: () => http.get<Category[]>('/api/productcategory/parents').then((r) => r.data),

  children: (parentId: number) =>
    http.get<Category[]>(`/api/productcategory/${parentId}/children`).then((r) => r.data),

  hasChildren: (categoryId: number) =>
    http.get<boolean>(`/api/productcategory/${categoryId}/has-children`).then((r) => r.data),

  hasProducts: (categoryId: number) =>
    http.get<boolean>(`/api/productcategory/${categoryId}/has-products`).then((r) => r.data),

  search: (term: string) =>
    http.get<Category[]>('/api/productcategory/search', { params: { term } }).then((r) => r.data),
}
