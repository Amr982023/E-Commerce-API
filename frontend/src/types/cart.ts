export interface CartItem {
  productItemId: number
  sku: string | null
  productName: string | null
  productImage: string | null
  qty: number
  unitPrice: number
  lineTotal: number
}

export interface Cart {
  cartId: number
  accountId: number
  items: CartItem[]
  totalQuantity: number
  subtotal: number
}
