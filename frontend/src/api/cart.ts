import { http } from './client'
import type { Cart } from '../types'

/** ShoppingCartController: the cart itself, one per account. */
export const cartApi = {
  get: (accountId: number) => http.get<Cart>(`/api/shoppingcart/account/${accountId}`).then((r) => r.data),

  addItem: (accountId: number, productItemId: number, qty: number) =>
    http
      .post(`/api/shoppingcart/account/${accountId}/item/${productItemId}`, null, { params: { qty } })
      .then((r) => r.data),

  updateItem: (accountId: number, productItemId: number, qty: number) =>
    http
      .put(`/api/shoppingcart/account/${accountId}/item/${productItemId}`, null, { params: { qty } })
      .then((r) => r.data),

  removeItem: (accountId: number, productItemId: number) =>
    http.delete(`/api/shoppingcart/account/${accountId}/item/${productItemId}`).then((r) => r.data),

  clear: (accountId: number) => http.delete(`/api/shoppingcart/account/${accountId}`).then((r) => r.data),
}
