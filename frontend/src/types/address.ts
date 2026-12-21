export interface Address {
  id: number
  unitNumber: string
  street: string
  region: string
  city: string
  postalCode: string
  isDefault: boolean
  countryId: number
  accountId: number
}

export interface CreateAddressRequest {
  accountId: number
  unitNumber: string
  street: string
  region: string
  city: string
  postalCode: string
  countryId: number
  makeDefault: boolean
}

export type UpdateAddressRequest = Partial<Omit<CreateAddressRequest, 'accountId'>>
