export interface OrderSummary {
  id: number
  userId: number
  orderStatusId: number
  statusName: string | null
  orderTotalCost: number
  currency: string
  orderDate: string
}

export interface OrderLine {
  shopOrderId: number
  productItemId: number
  qty: number
  price: number
  lineTotal: number
}

export interface OrderDetails {
  id: number
  userId: number
  userFullName: string | null
  orderStatusId: number
  statusName: string | null
  orderTotalCost: number
  subtotal: number
  discountAmount: number
  shippingCost: number
  taxAmount: number
  currency: string
  orderDate: string
  paidAt: string | null
  cancelledAt: string | null
  paymentMethodId: number | null
  paymentMethodName: string | null
  shippingMethodId: number
  shippingMethodName: string | null
  shippingAddressId: number
  shippingAddressSummary: string | null
  lines: OrderLine[]
}

export interface OrderStatus {
  id: number
  status: string
}

export interface ShippingMethod {
  id: number
  name: string
  price: number
}
