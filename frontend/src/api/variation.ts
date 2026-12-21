import { http } from './client'
import type { Variation, VariationOption, VariationWithOptions } from '../types'

export const variationApi = {
  byId: (id: number) => http.get<Variation>(`/api/variation/${id}`).then((r) => r.data),

  withOptions: (id: number) =>
    http.get<VariationWithOptions>(`/api/variation/${id}/options`).then((r) => r.data),

  forProductItem: (productItemId: number) =>
    http.get<Variation[]>(`/api/variation/productitem/${productItemId}`).then((r) => r.data),

  optionsForProductVariation: (productId: number, variationId: number) =>
    http
      .get<VariationOption[]>(`/api/variation/product/${productId}/variation/${variationId}/options`)
      .then((r) => r.data),

  treeForProduct: (productId: number) =>
    http.get<VariationWithOptions[]>(`/api/variation/product/${productId}/tree`).then((r) => r.data),
}
