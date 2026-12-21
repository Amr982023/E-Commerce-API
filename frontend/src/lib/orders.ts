/** Order statuses, matching enOrderStatus in the domain. */
export const OrderStatus = {
  Pending: 1,
  Processing: 2,
  Confirmed: 3,
  Packed: 4,
  Shipped: 5,
  OutForDelivery: 6,
  Delivered: 7,
  Cancelled: 8,
  Returned: 9,
  Refunded: 10,
  FailedPayment: 11,
  OnHold: 12,
} as const

export const orderStatusLabels: Record<number, string> = {
  1: 'Pending payment',
  2: 'Processing',
  3: 'Confirmed',
  4: 'Packed',
  5: 'Shipped',
  6: 'Out for delivery',
  7: 'Delivered',
  8: 'Cancelled',
  9: 'Returned',
  10: 'Refunded',
  11: 'Payment failed',
  12: 'On hold',
}

export type StatusTone = 'neutral' | 'progress' | 'good' | 'warn' | 'bad'

export const orderStatusTone: Record<number, StatusTone> = {
  1: 'warn',
  2: 'progress',
  3: 'progress',
  4: 'progress',
  5: 'progress',
  6: 'progress',
  7: 'good',
  8: 'bad',
  9: 'bad',
  10: 'bad',
  11: 'bad',
  12: 'neutral',
}

/**
 * Allowed next states, mirroring OrderStatusPolicy in the domain so the admin only offers
 * moves the API will accept. The API stays authoritative and answers 409 for anything else.
 */
export const orderTransitions: Record<number, number[]> = {
  1: [2, 3, 11, 8, 12],
  2: [3, 8, 11],
  3: [4, 8],
  4: [5, 8],
  5: [6, 9],
  6: [7, 9],
  7: [9, 10],
  9: [10],
  11: [1, 8],
  12: [1, 8],
  8: [],
  10: [],
}

/** A customer may cancel their own order only before it ships. */
export function customerCanCancel(statusId: number): boolean {
  return [1, 2, 3, 12].includes(statusId)
}

export function isPaidStatus(statusId: number): boolean {
  return [3, 2, 4, 5, 6, 7, 9, 10].includes(statusId)
}
