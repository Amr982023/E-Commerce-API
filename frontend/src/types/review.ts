export interface Review {
  id: number
  userId: number
  userName: string | null
  productItemId: number
  sku: string | null
  productName: string | null
  ratingValue: number
  comment: string | null
}

export interface TopRatedProduct {
  productItemId: number
  sku: string | null
  productImage: string | null
  price: number
}
