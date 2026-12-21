import { http } from './client'
import type { PaymentType } from '../types'

export const paymentTypeApi = {
  all: () => http.get<PaymentType[]>('/api/paymenttype').then((r) => r.data),
}
