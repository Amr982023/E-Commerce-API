import { http } from './client'
import type { OrderDetails, OrderSummary } from '../types'

/** ShopOrderController: the customer's orders and the admin's fulfilment actions. */
export const shopOrderApi = {
  details: (orderId: number) =>
    http.get<OrderDetails>(`/api/shoporder/${orderId}/details`).then((r) => r.data),

  forAccount: (accountId: number) =>
    http.get<OrderSummary[]>(`/api/shoporder/account/${accountId}`).then((r) => r.data),

  forAccountPaged: (accountId: number, page = 1, size = 10) =>
    http
      .get<OrderSummary[]>(`/api/shoporder/account/${accountId}/paged`, { params: { page, size } })
      .then((r) => r.data),

  byStatus: (status: number) =>
    http.get<OrderSummary[]>(`/api/shoporder/status/${status}`).then((r) => r.data),

  pending: () => http.get<OrderSummary[]>('/api/shoporder/pending').then((r) => r.data),

  inRange: (start: string, end: string) =>
    http.get<OrderSummary[]>('/api/shoporder/range', { params: { start, end } }).then((r) => r.data),

  cancel: (orderId: number) => http.put(`/api/shoporder/${orderId}/cancel`).then((r) => r.data),

  changeStatus: (orderId: number, status: number) =>
    http.put(`/api/shoporder/${orderId}/status/${status}`).then((r) => r.data),

  confirm: (orderId: number) => http.put(`/api/shoporder/${orderId}/confirm`).then((r) => r.data),

  todaySales: () => http.get<number>('/api/shoporder/reports/today-sales').then((r) => r.data),

  averageOrderValue: () =>
    http.get<number>('/api/shoporder/reports/average-order-value').then((r) => r.data),
}
