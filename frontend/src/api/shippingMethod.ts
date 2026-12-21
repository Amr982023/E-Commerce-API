import { http } from './client'
import type { ShippingMethod } from '../types'

export const shippingMethodApi = {
  all: () => http.get<ShippingMethod[]>('/api/shippingmethod').then((r) => r.data),
  available: () => http.get<ShippingMethod[]>('/api/shippingmethod/available').then((r) => r.data),
}
