import { http } from './client'
import type { OrderStatus } from '../types'

export const orderStatusApi = {
  all: () => http.get<OrderStatus[]>('/api/orderstatus').then((r) => r.data),
}
