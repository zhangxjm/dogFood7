import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, register as registerApi, getProfile, updateProfile, logout as logoutApi } from '../api/auth'
import type { LoginRequest, RegisterRequest, UserProfile, LoginResponse } from '../api/auth'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<UserProfile | null>(null)
  const userInfo = ref<UserProfile | null>(null)
  const loading = ref(false)

  const isLoggedIn = computed(() => !!token.value)
  const userId = computed(() => user.value?.id ?? userInfo.value?.id ?? null)
  const username = computed(() => user.value?.username ?? userInfo.value?.username ?? '')
  const avatar = computed(() => user.value?.avatar ?? userInfo.value?.avatar ?? '')
  const isAdmin = computed(() => (user.value?.role ?? userInfo.value?.role) === 'admin')

  async function handleLogin(data: LoginRequest): Promise<LoginResponse> {
    loading.value = true
    try {
      const response = await loginApi(data)
      const { token: newToken, user: newUser } = response.data
      token.value = newToken
      user.value = newUser
      userInfo.value = newUser
      localStorage.setItem('token', newToken)
      localStorage.setItem('userInfo', JSON.stringify(newUser))
      ElMessage.success('登录成功')
      return response.data
    } finally {
      loading.value = false
    }
  }

  async function handleRegister(data: RegisterRequest): Promise<LoginResponse> {
    loading.value = true
    try {
      const response = await registerApi(data)
      const { token: newToken, user: newUser } = response.data
      token.value = newToken
      user.value = newUser
      userInfo.value = newUser
      localStorage.setItem('token', newToken)
      localStorage.setItem('userInfo', JSON.stringify(newUser))
      ElMessage.success('注册成功')
      return response.data
    } finally {
      loading.value = false
    }
  }

  async function login(data: LoginRequest): Promise<boolean> {
    try {
      await handleLogin(data)
      return true
    } catch {
      return false
    }
  }

  async function register(data: RegisterRequest): Promise<boolean> {
    try {
      await handleRegister(data)
      return true
    } catch {
      return false
    }
  }

  async function fetchProfile(): Promise<UserProfile | null> {
    try {
      const response = await getProfile()
      user.value = response.data
      userInfo.value = response.data
      localStorage.setItem('userInfo', JSON.stringify(response.data))
      return response.data
    } catch {
      return null
    }
  }

  async function handleUpdateProfile(data: Partial<UserProfile>): Promise<UserProfile | null> {
    try {
      const response = await updateProfile(data)
      user.value = response.data
      userInfo.value = response.data
      localStorage.setItem('userInfo', JSON.stringify(response.data))
      return response.data
    } catch {
      return null
    }
  }

  async function logout(): Promise<void> {
    try {
      await logoutApi()
    } catch {
      // ignore logout API errors
    }
    token.value = null
    user.value = null
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    ElMessage.success('已退出登录')
  }

  function initFromStorage(): void {
    const storedUser = localStorage.getItem('userInfo')
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        user.value = parsed
        userInfo.value = parsed
      } catch {
        user.value = null
        userInfo.value = null
      }
    }
  }

  return {
    token,
    user,
    userInfo,
    loading,
    isLoggedIn,
    userId,
    username,
    avatar,
    isAdmin,
    handleLogin,
    handleRegister,
    login,
    register,
    fetchProfile,
    handleUpdateProfile,
    logout,
    initFromStorage
  }
})
