import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const token = ref(localStorage.getItem('token') || '')

  const isLoggedIn = computed(() => !!userInfo.value)
  const isAdmin = computed(() => userInfo.value?.role === 'admin')
  const isDoctor = computed(() => userInfo.value?.role === 'doctor')
  const isElder = computed(() => userInfo.value?.role === 'user')

  function setUser(data) {
    userInfo.value = data.user
    token.value = data.token
    localStorage.setItem('userInfo', JSON.stringify(data.user))
    localStorage.setItem('token', data.token)
  }

  function updateUser(data) {
    userInfo.value = { ...userInfo.value, ...data }
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
  }

  function logout() {
    userInfo.value = null
    token.value = ''
    localStorage.removeItem('userInfo')
    localStorage.removeItem('token')
  }

  return {
    userInfo,
    token,
    isLoggedIn,
    isAdmin,
    isDoctor,
    isElder,
    setUser,
    updateUser,
    logout
  }
})
