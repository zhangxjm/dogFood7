import { get, post } from './index'
import type { ApiResponse } from './index'

export interface LiveRoom {
  id: number
  title: string
  cover: string
  coverImage: string
  hostId: number
  hostName: string
  hostAvatar: string
  status: 'pending' | 'living' | 'ended'
  isLive: boolean
  viewerCount: number
  likeCount: number
  productIds: number[]
  productId?: number
  createdAt: string
  startedAt?: string
  endedAt?: string
  category?: string
}

export interface Danmaku {
  id: number
  userId: number
  username: string
  content: string
  timestamp: number
  color?: string
}

export function getLiveRooms(params?: {
  status?: string
  isLive?: boolean
  page?: number
  pageSize?: number
}): Promise<ApiResponse<{ list: LiveRoom[]; total: number }>> {
  return get<{ list: LiveRoom[]; total: number }>('/lives', params)
}

export function getLiveRoomDetail(id: number): Promise<ApiResponse<LiveRoom>> {
  return get<LiveRoom>(`/lives/${id}`)
}

export function getLiveDetail(id: number): Promise<ApiResponse<LiveRoom>> {
  return get<LiveRoom>(`/lives/${id}`)
}

export function getFeaturedLives(): Promise<ApiResponse<LiveRoom[]>> {
  return get<LiveRoom[]>('/lives/featured')
}

export function joinLive(id: number): Promise<ApiResponse<{ roomId: number; viewerCount: number }>> {
  return post<{ roomId: number; viewerCount: number }>(`/lives/${id}/join`)
}

export function leaveLive(id: number): Promise<ApiResponse<{ roomId: number; viewerCount: number }>> {
  return post<{ roomId: number; viewerCount: number }>(`/lives/${id}/leave`)
}

export function sendDanmaku(id: number, data: { content: string; color?: string }): Promise<ApiResponse<Danmaku>> {
  return post<Danmaku>(`/lives/${id}/danmaku`, data)
}

export function likeLive(id: number): Promise<ApiResponse<{ roomId: number; likeCount: number }>> {
  return post<{ roomId: number; likeCount: number }>(`/lives/${id}/like`)
}
