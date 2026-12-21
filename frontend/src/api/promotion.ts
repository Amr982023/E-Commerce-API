import { http } from './client'
import type { Promotion, PromotionInput } from '../types'

export const promotionApi = {
  active: () => http.get<Promotion[]>('/api/promotion/active').then((r) => r.data),

  forCategory: (categoryId: number) =>
    http.get<Promotion[]>(`/api/promotion/category/${categoryId}`).then((r) => r.data),

  forProduct: (productId: number) =>
    http.get<Promotion[]>(`/api/promotion/product/${productId}`).then((r) => r.data),

  bestDiscount: (productItemId: number) =>
    http
      .get<number>(`/api/promotion/productitem/${productItemId}/best-rate`)
      .then((r) => r.data),

  applyBest: (productItemId: number) =>
    http.post(`/api/promotion/productitem/${productItemId}/apply`).then((r) => r.data),

  create: (body: PromotionInput) => http.post<Promotion>('/api/promotion', body).then((r) => r.data),

  update: (id: number, body: PromotionInput) =>
    http.put(`/api/promotion/${id}`, body).then((r) => r.data),

  remove: (id: number) => http.delete(`/api/promotion/${id}`).then((r) => r.data),

  setCategories: (promotionId: number, categoryIds: number[]) =>
    http.put(`/api/promotion/${promotionId}/categories`, { categoryIds }).then((r) => r.data),
}
