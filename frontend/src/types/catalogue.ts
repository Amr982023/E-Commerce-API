export interface Category {
  id: number
  categoryName: string
  parentCategoryId: number | null
}

export interface CategoryNode extends Category {
  children: CategoryNode[]
}

export interface ProductCard {
  id: number
  name: string
  categoryId: number
  productImage: string | null
  price: number
  maxPrice: number
  qtyInStock: number
}

export interface ProductItem {
  id: number
  sku: string
  price: number
  qtyInStock: number
  productImage: string
}

export interface ProductItemDetails extends ProductItem {
  productName: string
  images: string[]
}

export interface ProductDetails {
  id: number
  name: string
  description: string
  categoryId: number
  categoryName: string
  productItems: ProductItem[]
}

export interface CreateProductRequest {
  id: number
  name: string
  description: string
  productImage: string
  categoryId: number
  productItems: Omit<ProductItem, 'id'>[]
}

export interface Variation {
  id: number
  name: string
}

export interface VariationOption {
  id: number
  variationId: number
  value: string
}

export interface VariationWithOptions {
  variationId: number
  variationName: string
  options: VariationOption[]
}

export interface ProductConfiguration {
  productItemId: number
  variationOptionId: number
  variationName: string | null
  optionValue: string | null
}

export interface ProductItemStock {
  productId: number
  totalStock: number
  itemsInStock: number
  itemsOutOfStock: number
}
