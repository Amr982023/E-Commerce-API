export interface Promotion {
  id: number
  name: string
  description: string
  discountRate: number
  startDate: string
  endDate: string
  code: string | null
  isActive: boolean | null
}

export interface PromotionInput {
  id?: number
  name: string
  description: string
  discountRate: number
  startDate: string
  endDate: string
  code: string | null
  isActive: boolean
}
