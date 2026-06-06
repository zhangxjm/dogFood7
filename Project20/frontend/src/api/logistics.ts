import { get, post } from './index'
import type { ApiResponse } from './index'

export interface LogisticsCompany {
  id: number
  name: string
  code: string
  icon: string
}

export interface LogisticsTrack {
  id: number
  logisticsId: number
  status: string
  description: string
  location?: string
  operator?: string
  timestamp: string
}

export interface Logistics {
  id: number
  orderId: number
  orderNo: string
  companyId: number
  companyName: string
  trackingNo: string
  status: 'pending' | 'shipped' | 'in_transit' | 'delivered' | 'failed'
  senderName: string
  senderPhone: string
  senderAddress: string
  receiverName: string
  receiverPhone: string
  receiverAddress: string
  shippedAt?: string
  deliveredAt?: string
  createdAt: string
  tracks?: LogisticsTrack[]
}

export interface CreateShipmentRequest {
  orderId: number
  companyId: number
  trackingNo: string
  remark?: string
}

export function getLogistics(orderId?: number, page = 1, pageSize = 10): Promise<ApiResponse<{ list: Logistics[]; total: number }>> {
  return get<{ list: Logistics[]; total: number }>('/logistics', { orderId, page, pageSize })
}

export function createShipment(data: CreateShipmentRequest): Promise<ApiResponse<Logistics>> {
  return post<Logistics>('/logistics', data)
}

export function getLogisticsTracks(id: number): Promise<ApiResponse<{ logisticsId: number; tracks: LogisticsTrack[] }>> {
  return get<{ logisticsId: number; tracks: LogisticsTrack[] }>(`/logistics/${id}/tracks`)
}
