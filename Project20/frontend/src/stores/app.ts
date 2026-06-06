import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import type { MessageParams } from 'element-plus'
import type { NotificationParamsTyped } from 'element-plus'

export interface ToastMessage {
  id: number
  type: 'success' | 'warning' | 'info' | 'error'
  message: string
  duration?: number
}

export const useAppStore = defineStore('app', () => {
  const loading = ref(false)
  const loadingText = ref('Loading...')
  const messages = ref<ToastMessage[]>([])
  let messageId = 0

  function showLoading(text = 'Loading...'): void {
    loadingText.value = text
    loading.value = true
  }

  function hideLoading(): void {
    loading.value = false
    loadingText.value = 'Loading...'
  }

  function showToast(
    type: ToastMessage['type'] = 'info',
    message: string,
    duration = 3000
  ): number {
    const id = ++messageId
    const options: MessageParams = {
      message,
      duration,
      type
    }
    ElMessage(options)
    messages.value.push({ id, type, message, duration })
    if (messages.value.length > 10) {
      messages.value.shift()
    }
    return id
  }

  function showSuccess(message: string, duration?: number): number {
    return showToast('success', message, duration)
  }

  function showError(message: string, duration?: number): number {
    return showToast('error', message, duration)
  }

  function showWarning(message: string, duration?: number): number {
    return showToast('warning', message, duration)
  }

  function showInfo(message: string, duration?: number): number {
    return showToast('info', message, duration)
  }

  function showNotification(
    title: string,
    message: string,
    type: 'success' | 'warning' | 'info' | 'error' = 'info',
    duration = 4500
  ): void {
    const options: NotificationParamsTyped = {
      title,
      message,
      type,
      duration
    }
    ElNotification(options)
  }

  function clearMessages(): void {
    messages.value = []
  }

  async function withLoading<T>(
    fn: () => Promise<T>,
    loadingText = 'Loading...'
  ): Promise<T> {
    showLoading(loadingText)
    try {
      return await fn()
    } finally {
      hideLoading()
    }
  }

  return {
    loading,
    loadingText,
    messages,
    showLoading,
    hideLoading,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showNotification,
    clearMessages,
    withLoading
  }
})
