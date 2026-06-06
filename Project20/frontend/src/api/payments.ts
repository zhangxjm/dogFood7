import { get, post } from './index'
import type { ApiResponse } from './index'

export interface Payment {
  id: number
  orderId: number
  orderNo: string
  amount: number
  method: 'alipay' | 'wechat' | 'balance'
  status: 'pending' | 'success' | 'failed' | 'refunded'
  transactionId?: string
  paidAt?: string
  createdAt: string
}

export interface CreatePaymentRequest {
  orderId: number
  method: 'alipay' | 'wechat' | 'balance'
}

export interface PaymentProcessRequest {
  paymentId: number
  payPassword?: string
}

export function createPayment(data: CreatePaymentRequest): Promise<ApiResponse<Payment & { payUrl?: string; qrCode?: string }>> {
  return post<Payment & { payUrl?: string; qrCode?: string }>('/payments', data)
}

export function processPayment(data: PaymentProcessRequest): Promise<ApiResponse<Payment>> {
  return post<Payment>('/payments/process', data)
}

export function getPaymentStatus(id: number): Promise<ApiResponse<{ paymentId: number; status: string; paidAt?: string }>> {
  return get<{ paymentId: number; status: string; paidAt?: string }>(`/payments/${id}/status`)
}
