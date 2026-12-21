import { http } from './client'
import type { CreateProductRequest, ProductCard, ProductDetails } from '../types'

/** ProductController: the catalogue itself. */
export const productApi = {
  byId: (id: number) => http.get<ProductDetails>(`/api/product/${id}`).then((r) => r.data),

  details: (id: number) => http.get<ProductDetails>(`/api/product/${id}/details`).then((r) => r.data),

  search: (term: string, limit = 20) =>
    http.get<ProductCard[]>('/api/product/search', { params: { term, limit } }).then((r) => r.data),

  byCategory: (categoryId: number) =>
    http.get<ProductCard[]>(`/api/product/category/${categoryId}`).then((r) => r.data),

  bestSelling: (limit = 10) =>
    http.get<ProductCard[]>('/api/product/best-selling', { params: { limit } }).then((r) => r.data),

  create: (body: CreateProductRequest) => http.post('/api/product/Create', body).then((r) => r.data),

  update: (id: number, body: CreateProductRequest) =>
    http.put(`/api/product/${id}`, body).then((r) => r.data),

  remove: (id: number) => http.delete(`/api/product/${id}`).then((r) => r.data),
}
