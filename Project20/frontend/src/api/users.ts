import { get, post, put, del } from './index'
import type { ApiResponse } from './index'

export interface Address {
  id: number
  userId: number
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  id: number
  userId: number
  productId: number
  productName: string
  productImage: string
  price: number
  originalPrice: number
  quantity: number
  selected: boolean
  stock: number
  spec: string
  status: string
  images: string[]
  createdAt: string
  updatedAt: string
}

export interface AddAddressRequest {
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault?: boolean
}

export interface AddToCartRequest {
  productId: number
  quantity: number
}

export function getAddresses(): Promise<ApiResponse<Address[]>> {
  return get<Address[]>('/users/addresses')
}

export function addAddress(data: AddAddressRequest): Promise<ApiResponse<Address>> {
  return post<Address>('/users/addresses', data)
}

export function updateAddress(id: number, data: Partial<AddAddressRequest>): Promise<ApiResponse<Address>> {
  return put<Address>(`/users/addresses/${id}`, data)
}

export function deleteAddress(id: number): Promise<ApiResponse<null>> {
  return del<null>(`/users/addresses/${id}`)
}

export function getCart(): Promise<ApiResponse<CartItem[]>> {
  return get<CartItem[]>('/users/cart')
}

export function addToCart(data: AddToCartRequest): Promise<ApiResponse<CartItem[]>> {
  return post<CartItem[]>('/users/cart', data)
}

export function updateCartItem(id: number, data: { quantity?: number; selected?: boolean }): Promise<ApiResponse<CartItem[]>> {
  return put<CartItem[]>(`/users/cart/${id}`, data)
}

export function removeFromCart(id: number): Promise<ApiResponse<null>> {
  return del<null>(`/users/cart/${id}`)
}

export function clearCart(): Promise<ApiResponse<null>> {
  return del<null>('/users/cart')
}
