/** enPaymentStatus: 1 Pending, 2 RequiresAction, 3 Processing, 4 Succeeded, 5 Failed, 6 Cancelled, 7 Refunded, 8 PartiallyRefunded. */
export const PaymentStatus = {
  Pending: 1,
  RequiresAction: 2,
  Processing: 3,
  Succeeded: 4,
  Failed: 5,
  Cancelled: 6,
  Refunded: 7,
  PartiallyRefunded: 8,
} as const

export interface PaymentIntent {
  paymentId: number
  orderId: number
  provider: string
  paymentIntentId: string | null
  clientSecret: string | null
  amount: number
  currency: string
  status: number
}

export interface Payment {
  paymentId: number
  orderId: number
  provider: string
  amount: number
  refundedAmount: number
  currency: string
  status: number
  failureReason: string | null
  createdAt: string
  updatedAt: string
}

export interface PaymentMethod {
  id: number
  accountId: number
  paymentType: { id: number; type: string }
  provider: string
  accountNumber: string
  expiryDate: string
  isDefault: boolean
  isExpired: boolean
}

export interface PaymentType {
  id: number
  type: string
}

export interface CreatePaymentMethodRequest {
  accountId: number
  paymentTypeId: number
  accountNumber: string
  provider: string
  expiryDate: string
  makeDefault: boolean
}
