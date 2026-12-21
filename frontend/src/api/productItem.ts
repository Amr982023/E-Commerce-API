import { http } from './client'
import type { ProductItem, ProductItemDetails, ProductItemStock } from '../types'

export const productItemApi = {
  details: (id: number) =>
    http.get<ProductItemDetails>(`/api/productitem/${id}/details`).then((r) => r.data),

  byProduct: (productId: number) =>
    http.get<ProductItem[]>(`/api/productitem/product/${productId}`).then((r) => r.data),

  byOptions: (productId: number, optionIds: number[]) =>
    http
      .post<ProductItem[]>(`/api/productitem/product/${productId}/options`, { optionIds })
      .then((r) => r.data),

  inStock: (productItemId: number, qty: number) =>
    http
      .get<boolean>(`/api/productitem/stock/${productItemId}`, { params: { qty } })
      .then((r) => r.data),

  images: (productItemId: number) =>
    http.get<string[]>(`/api/productitem/images/${productItemId}`).then((r) => r.data),

  price: (productItemId: number) =>
    http.get<number>(`/api/productitem/price/${productItemId}`).then((r) => r.data),

  stockSummary: (productId: number) =>
    http.get<ProductItemStock>(`/api/productitem/product/${productId}/stock-summary`).then((r) => r.data),

  decreaseStock: (productItemId: number, qty: number) =>
    http
      .put(`/api/productitem/${productItemId}/stock/decrease`, null, { params: { qty } })
      .then((r) => r.data),

  increaseStock: (productItemId: number, qty: number) =>
    http
      .put(`/api/productitem/${productItemId}/stock/increase`, null, { params: { qty } })
      .then((r) => r.data),
}
