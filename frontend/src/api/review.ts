import { http } from './client'
import type { Review, TopRatedProduct } from '../types'

export const reviewApi = {
  forProductItem: (productItemId: number) =>
    http.get<Review[]>(`/api/userreview/productitem/${productItemId}`).then((r) => r.data),

  recentForProduct: (productId: number, limit = 10) =>
    http
      .get<Review[]>(`/api/userreview/product/${productId}/recent`, { params: { limit } })
      .then((r) => r.data),

  topRated: (limit = 10) =>
    http.get<TopRatedProduct[]>('/api/userreview/top-rated', { params: { limit } }).then((r) => r.data),
}
