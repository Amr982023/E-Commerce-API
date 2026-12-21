import { http } from './client'
import type { VariationOption } from '../types'

export const variationOptionApi = {
  forVariation: (variationId: number) =>
    http.get<VariationOption[]>(`/api/variationoption/variation/${variationId}`).then((r) => r.data),

  forProduct: (productId: number, variationId: number) =>
    http
      .get<VariationOption[]>(`/api/variationoption/product/${productId}/variation/${variationId}`)
      .then((r) => r.data),

  forProductItem: (productItemId: number) =>
    http
      .get<VariationOption[]>(`/api/variationoption/OptionsForProductItem/${productItemId}`)
      .then((r) => r.data),
}
