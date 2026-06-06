import { get } from './index'
import type { ApiResponse } from './index'

export interface Category {
  id: number
  name: string
  icon: string
  image?: string
  parentId?: number
  sort?: number
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  originalPrice: number
  stock: number
  sales: number
  images: string[]
  image: string
  categoryId: number
  categoryName: string
  status: number
  createdAt: string
  rating?: number
  origin?: string
}

export interface Comment {
  id: number
  userId: number
  username: string
  avatar: string
  productId: number
  content: string
  rating: number
  images: string[]
  createdAt: string
}

export interface ProductListParams {
  page?: number
  pageSize?: number
  categoryId?: number
  category?: string
  keyword?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  minPrice?: number
  maxPrice?: number
}

export function getCategories(): Promise<ApiResponse<Category[]>> {
  return get<Category[]>('/products/categories')
}

export function getProducts(params: ProductListParams = {}): Promise<ApiResponse<{ list: Product[]; total: number }>> {
  return get<{ list: Product[]; total: number }>('/products', params)
}

export function getProductDetail(id: number): Promise<ApiResponse<Product>> {
  return get<Product>(`/products/${id}`)
}

export function getFeaturedProducts(): Promise<ApiResponse<Product[]>> {
  return get<Product[]>('/products/featured')
}

export function getComments(productId: number, page = 1, pageSize = 10): Promise<ApiResponse<{ list: Comment[]; total: number }>> {
  return get<{ list: Comment[]; total: number }>(`/products/${productId}/comments`, { page, pageSize })
}
