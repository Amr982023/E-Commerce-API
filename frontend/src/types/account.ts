export interface Account {
  id: number
  userName: string
  userRole: number
  userId: number
}

export interface AuthResponse {
  accessToken: string
  account: Account
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  userName: string
  password: string
  firstName: string
  lastName: string
  phone: string
  email: string
  unitNumber: string
  street: string
  region: string
  city: string
  postalCode: string
  isAddressDefault: boolean
  countryId: number
  paymentTypeId: number
  accountNumber: string
  provider: string
  expiryDate: string
  isPaymentMethodDefault: boolean
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export interface UpdateAccountRequest {
  email?: string
  phone?: string
  userRole?: number
}

export interface AccountWithDetails {
  id: number
  userName: string
  createdAt: string
  userRole: number
  user: {
    id: number
    firstName: string
    lastName: string
    fullName: string
    phone: string
    email: string
  }
  addresses: import('./address').Address[]
  paymentMethods: import('./payment').PaymentMethod[]
}
