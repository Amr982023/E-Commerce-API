/** Roles come from TokenGenerator: 1 Admin, 2 Customer, 3 Seller, 4 Delivery, 5 Support. */
export const UserRole = {
  Admin: 1,
  Customer: 2,
  Seller: 3,
  Delivery: 4,
  Support: 5,
} as const

export type UserRoleValue = (typeof UserRole)[keyof typeof UserRole]

export const roleLabels: Record<number, string> = {
  1: 'Admin',
  2: 'Customer',
  3: 'Seller',
  4: 'Delivery',
  5: 'Support',
}

/** ASP.NET ProblemDetails, the shape every error comes back in. */
export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  traceId?: string
  errors?: Record<string, string[]>
}

export interface Paged<T> {
  items: T[]
  page: number
  size: number
}
