import { http } from './client'
import type { CartItem } from '../types'

/** ShoppingCartItemController: line-level reads and quantity changes. */
export const cartItemApi = {
  list: (accountId: number) =>
    http.get<CartItem[]>(`/api/shoppingcartitem/account/${accountId}`).then((r) => r.data),

  listWithDetails: (accountId: number) =>
    http.get(`/api/shoppingcartitem/account/${accountId}/details`).then((r) => r.data),

  get: (accountId: number, productItemId: number) =>
    http.get<CartItem>(`/api/shoppingcartitem/account/${accountId}/item/${productItemId}`).then((r) => r.data),

  updateQuantity: (accountId: number, productItemId: number, qty: number) =>
    http
      .put(`/api/shoppingcartitem/account/${accountId}/item/${productItemId}`, null, { params: { qty } })
      .then((r) => r.data),

  lineTotal: (accountId: number, productItemId: number) =>
    http
      .get<number>(`/api/shoppingcartitem/account/${accountId}/item/${productItemId}/total`)
      .then((r) => r.data),
}
