import { http } from './client'

/** PromotionCategoryController: which categories a promotion applies to. Admin only. */
export const promotionCategoryApi = {
  add: (promotionId: number, categoryId: number) =>
    http.post(`/api/promotioncategory/promotion/${promotionId}/category/${categoryId}`).then((r) => r.data),

  addMany: (promotionId: number, categoryIds: number[]) =>
    http
      .post(`/api/promotioncategory/promotion/${promotionId}/categories`, { categoryIds })
      .then((r) => r.data),

  remove: (promotionId: number, categoryId: number) =>
    http
      .delete(`/api/promotioncategory/promotion/${promotionId}/category/${categoryId}`)
      .then((r) => r.data),

  removeAll: (promotionId: number) =>
    http.delete(`/api/promotioncategory/promotion/${promotionId}/categories`).then((r) => r.data),

  replace: (promotionId: number, categoryIds: number[]) =>
    http
      .put(`/api/promotioncategory/promotion/${promotionId}/categories`, { categoryIds })
      .then((r) => r.data),
}
