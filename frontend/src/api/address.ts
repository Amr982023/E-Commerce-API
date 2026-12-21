import { http } from './client'
import type { Address, CreateAddressRequest, UpdateAddressRequest } from '../types'

export const addressApi = {
  byAccount: (accountId: number) =>
    http.get<Address[]>(`/api/address/Byaccount/${accountId}`).then((r) => r.data),

  defaultFor: (accountId: number) =>
    http.get<Address>(`/api/address/DefaultAddressByAccount/${accountId}`).then((r) => r.data),

  create: (body: CreateAddressRequest) => http.post<Address>('/api/address', body).then((r) => r.data),

  update: (addressId: number, body: UpdateAddressRequest) =>
    http.put(`/api/address/${addressId}`, body).then((r) => r.data),

  remove: (addressId: number) => http.delete(`/api/address/${addressId}`).then((r) => r.data),

  setDefault: (accountId: number, addressId: number) =>
    http.put(`/api/address/account/${accountId}/Set-Default/${addressId}`).then((r) => r.data),
}
