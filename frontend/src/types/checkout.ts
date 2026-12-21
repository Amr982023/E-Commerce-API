import type { PaymentIntent } from './payment'

export interface CheckoutRequest {
  shippingAddressId: number
  shippingMethodId: number
  paymentMethodId?: number | null
  promotionCode?: string | null
}

export interface CheckoutQuote {
  subtotal: number
  discountAmount: number
  shippingCost: number
  taxAmount: number
  total: number
  currency: string
  promotionCode: string | null
  promotionName: string | null
  lineCount: number
}

export interface CheckoutResult {
  orderId: number
  status: number
  subtotal: number
  discountAmount: number
  shippingCost: number
  taxAmount: number
  total: number
  currency: string
  payment: PaymentIntent | null
  replayed: boolean
}
