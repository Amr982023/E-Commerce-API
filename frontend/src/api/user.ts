import { http } from './client'
import type { StoreUser, UserDetails } from '../types'

export const userApi = {
  details: (userId: number) => http.get<UserDetails>(`/api/user/${userId}/details`).then((r) => r.data),

  byAccount: (accountId: number) =>
    http.get<StoreUser>(`/api/user/by-account/${accountId}`).then((r) => r.data),

  byEmail: (email: string) => http.get<StoreUser>('/api/user/by-email', { params: { email } }).then((r) => r.data),

  search: (params: { name?: string; email?: string; phone?: string }) =>
    http.get<StoreUser[]>('/api/user/search', { params }).then((r) => r.data),
}
