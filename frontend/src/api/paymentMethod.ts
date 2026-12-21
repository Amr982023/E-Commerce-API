import { http } from './client'
import type { CreatePaymentMethodRequest, PaymentMethod } from '../types'

export const paymentMethodApi = {
  byAccount: (accountId: number) =>
    http.get<PaymentMethod[]>(`/api/paymentmethod/byaccount/${accountId}`).then((r) => r.data),

  validFor: (accountId: number) =>
    http.get<PaymentMethod[]>(`/api/paymentmethod/account/${accountId}/valid`).then((r) => r.data),

  create: (body: CreatePaymentMethodRequest) =>
    http.post<PaymentMethod>('/api/paymentmethod', body).then((r) => r.data),

  remove: (id: number) => http.delete(`/api/paymentmethod/${id}`).then((r) => r.data),

  setDefault: (accountId: number, id: number) =>
    http.put(`/api/paymentmethod/account/${accountId}/set-default/${id}`).then((r) => r.data),
}
