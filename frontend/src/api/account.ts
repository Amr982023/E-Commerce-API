import { http } from './client'
import type { Account, AuthResponse, ChangePasswordRequest, LoginRequest, RegisterRequest, UpdateAccountRequest } from '../types'

export const accountApi = {
  login: (body: LoginRequest) => http.post<AuthResponse>('/api/account/login', body).then((r) => r.data),

  register: (body: RegisterRequest) => http.post<Account>('/api/account/register', body).then((r) => r.data),

  me: (accountId: number) => http.get<Account>(`/api/account/${accountId}`).then((r) => r.data),

  withDetails: (accountId: number) =>
    http.get(`/api/account/WithDetails/${accountId}`).then((r) => r.data),

  update: (accountId: number, body: UpdateAccountRequest) =>
    http.put(`/api/account/${accountId}`, body).then((r) => r.data),

  changePassword: (accountId: number, body: ChangePasswordRequest) =>
    http.put(`/api/account/change-password/${accountId}`, body).then((r) => r.data),

  all: () => http.get<Account[]>('/api/account/GetAll').then((r) => r.data),

  search: (params: { username?: string; email?: string }) =>
    http.get<Account[]>('/api/account/search', { params }).then((r) => r.data),

  usernameExists: (username: string) =>
    http.get<boolean>('/api/account/check-username', { params: { username } }).then((r) => r.data),
}
