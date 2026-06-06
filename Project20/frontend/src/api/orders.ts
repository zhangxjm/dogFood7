import { get, post, put } from './index'
import type { ApiResponse } from './index'

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string
  price: number
  quantity: number
  subtotal: number
}

export interface Order {
  id: number
  orderNo: string
  userId: number
  totalAmount: number
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled'
  items: OrderItem[]
  addressId: number
  addressDetail?: string
  paymentMethod?: string
  paidAt?: string
  shippedAt?: string
  completedAt?: string
  cancelledAt?: string
  createdAt: string
}

export interface CreateOrderRequest {
  cartIds?: number[]
  items?: { productId: number; quantity: number }[]
  addressId: number
  remark?: string
}

export interface OrderListParams {
  page?: number
  pageSize?: number
  status?: string
}

export function createOrder(data: CreateOrderRequest): Promise<ApiResponse<Order>> {
  return post<Order>('/orders', data)
}

export function getOrders(params: OrderListParams): Promise<ApiResponse<{ list: Order[]; total: number }>> {
  return get<{ list: Order[]; total: number }>('/orders', params)
}

export function getOrderDetail(id: number): Promise<ApiResponse<Order>> {
  return get<Order>(`/orders/${id}`)
}

export function cancelOrder(id: number, reason?: string): Promise<ApiResponse<Order>> {
  return put<Order>(`/orders/${id}/cancel`, { reason })
}

export function confirmOrder(id: number): Promise<ApiResponse<Order>> {
  return put<Order>(`/orders/${id}/confirm`)
}
