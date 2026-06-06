import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart as apiClearCart
} from '../api/users'
import type { CartItem, AddToCartRequest } from '../api/users'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const loading = ref(false)
  const addingToCart = ref(false)

  const selectedItems = computed(() => items.value.filter(item => item.selected))

  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const selectedCount = computed(() =>
    selectedItems.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  const selectedPrice = computed(() =>
    selectedItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  const allSelected = computed(() =>
    items.value.length > 0 && items.value.every(item => item.selected)
  )

  async function fetchCart(): Promise<CartItem[]> {
    loading.value = true
    try {
      const response = await getCart()
      items.value = response.data
      return response.data
    } finally {
      loading.value = false
    }
  }

  async function handleAddToCart(data: AddToCartRequest): Promise<CartItem[] | null> {
    if (addingToCart.value) return null
    addingToCart.value = true
    try {
      const response = await addToCart(data)
      items.value = response.data
      return response.data
    } finally {
      addingToCart.value = false
    }
  }

  async function handleUpdateCartItem(id: number, data: { quantity?: number; selected?: boolean }): Promise<CartItem[]> {
    const response = await updateCartItem(id, data)
    items.value = response.data
    return response.data
  }

  async function handleRemoveFromCart(id: number): Promise<void> {
    await removeFromCart(id)
    items.value = items.value.filter(item => item.id !== id)
  }

  async function handleClearCart(): Promise<void> {
    await apiClearCart()
    items.value = []
  }

  function toggleSelect(id: number): void {
    const item = items.value.find(i => i.id === id)
    if (item) {
      item.selected = !item.selected
    }
  }

  function toggleSelectAll(): void {
    const newSelected = !allSelected.value
    for (const item of items.value) {
      item.selected = newSelected
    }
  }

  function clearLocalCart(): void {
    items.value = []
  }

  return {
    items,
    loading,
    addingToCart,
    selectedItems,
    totalCount,
    selectedCount,
    totalPrice,
    selectedPrice,
    allSelected,
    fetchCart,
    handleAddToCart,
    handleUpdateCartItem,
    handleRemoveFromCart,
    handleClearCart,
    toggleSelect,
    toggleSelectAll,
    clearLocalCart
  }
})
