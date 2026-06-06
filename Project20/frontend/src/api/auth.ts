import { post, get, put } from './index'
import type { ApiResponse } from './index'

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  email: string
  phone?: string
}

export interface UserProfile {
  id: number
  username: string
  email: string
  phone: string
  avatar: string
  nickname: string
  createdAt: string
  updatedAt: string
  role?: 'user' | 'admin'
}

export interface LoginResponse {
  token: string
  user: UserProfile
}

export function login(data: LoginRequest): Promise<ApiResponse<LoginResponse>> {
  return post<LoginResponse>('/auth/login', data)
}

export function register(data: RegisterRequest): Promise<ApiResponse<LoginResponse>> {
  return post<LoginResponse>('/auth/register', data)
}

export function getProfile(): Promise<ApiResponse<UserProfile>> {
  return get<UserProfile>('/auth/profile')
}

export function updateProfile(data: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
  return put<UserProfile>('/auth/profile', data)
}

export function logout(): Promise<ApiResponse<null>> {
  return post<null>('/auth/logout')
}
