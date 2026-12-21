import { http } from './client'
import type { ProductConfiguration, ProductItem, VariationOption } from '../types'

/** ProductConfigurationController: which options an item carries, and the reverse lookup. */
export const productConfigurationApi = {
  forItem: (productItemId: number) =>
    http.get<ProductConfiguration[]>(`/api/productconfiguration/productitem/${productItemId}`).then((r) => r.data),

  optionsForProduct: (productId: number) =>
    http
      .get<VariationOption[]>(`/api/productconfiguration/product/${productId}/options`)
      .then((r) => r.data),

  match: (productId: number, optionIds: number[]) =>
    http
      .post<ProductItem>(`/api/productconfiguration/product/${productId}/match`, { optionIds })
      .then((r) => r.data),

  itemsForOption: (variationOptionId: number) =>
    http
      .get<ProductItem[]>(`/api/productconfiguration/GetItemsByOption/${variationOptionId}`)
      .then((r) => r.data),
}
