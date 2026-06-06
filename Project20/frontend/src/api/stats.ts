import { get } from './index'
import type { ApiResponse } from './index'

export interface DashboardStats {
  totalUsers: number
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  todayOrders: number
  todayRevenue: number
  pendingOrders: number
  lowStockProducts: number
  salesTrend: { date: string; orders: number; revenue: number }[]
  categorySales: { category: string; amount: number; count: number }[]
}

export interface LiveStats {
  totalLives: number
  activeLives: number
  totalViewers: number
  totalLikes: number
  liveDuration: number
  topRooms: {
    id: number
    title: string
    hostName: string
    viewerCount: number
    likeCount: number
    status: string
  }[]
}

export interface RealtimeStats {
  onlineUsers: number
  activeOrders: number
  liveViewers: number
  recentOrders: {
    id: number
    orderNo: string
    username: string
    amount: number
    status: string
    createdAt: string
  }[]
  recentDanmakus: {
    id: number
    liveId: number
    liveTitle: string
    username: string
    content: string
    timestamp: string
  }[]
}

export function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  return get<DashboardStats>('/stats/dashboard')
}

export function getLiveStats(): Promise<ApiResponse<LiveStats>> {
  return get<LiveStats>('/stats/lives')
}

export function getRealtimeStats(): Promise<ApiResponse<RealtimeStats>> {
  return get<RealtimeStats>('/stats/realtime')
}
