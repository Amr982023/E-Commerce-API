export interface StoreUser {
  id: number
  firstName: string
  lastName: string
  fullName: string
  phone: string
  email: string
}

export interface UserDetails extends StoreUser {
  ordersCount: number
  reviewsCount: number
  lastOrderId: number | null
  lastOrderDate: string | null
  lastOrderTotalCost: number | null
}
