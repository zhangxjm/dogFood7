<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { ElMessage } from 'element-plus'
import { Delete, ShoppingCart } from '@element-plus/icons-vue'
import type { CartItem } from '@/api/users'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()

const loading = ref(false)

const cartItems = computed(() => cartStore.items)

const totalPrice = computed(() => {
  return cartStore.selectedPrice.toFixed(2)
})

const selectedCount = computed(() => {
  return cartStore.selectedCount
})

const isAllSelected = computed(() => {
  return cartStore.allSelected
})

async function handleQuantityChange(item: CartItem, quantity: number) {
  if (quantity < 1) return
  await cartStore.handleUpdateCartItem(item.id, { quantity })
}

async function handleRemove(id: number) {
  await cartStore.handleRemoveFromCart(id)
  ElMessage.success('已移除商品')
}

async function handleRemoveSelected() {
  const selected = cartStore.selectedItems
  for (const item of selected) {
    await cartStore.handleRemoveFromCart(item.id)
  }
  ElMessage.success('已移除选中商品')
}

const checkout = () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  if (cartStore.selectedItems.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }
  router.push('/checkout')
}

onMounted(async () => {
  if (userStore.isLoggedIn) {
    loading.value = true
    try {
      await cartStore.fetchCart()
    } finally {
      loading.value = false
    }
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-5xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-gray-800 mb-6 flex items-center">
        <el-icon class="mr-3" style="color: #C41E3A;"><ShoppingCart /></el-icon>
        购物车
      </h1>

      <div v-if="cartItems.length > 0" class="bg-white rounded-lg shadow-md overflow-hidden">
        <div class="flex items-center p-4 bg-gray-50 border-b">
          <el-checkbox :model-value="isAllSelected" @change="cartStore.toggleSelectAll">
            全选
          </el-checkbox>
          <span class="ml-8 text-gray-600">商品信息</span>
          <span class="ml-auto text-gray-600 w-32 text-center">单价</span>
          <span class="w-40 text-center text-gray-600">数量</span>
          <span class="w-32 text-center text-gray-600">小计</span>
          <span class="w-24 text-center text-gray-600">操作</span>
        </div>

        <div
          v-for="item in cartItems"
          :key="item.id"
          class="flex items-center p-4 border-b hover:bg-gray-50"
        >
          <el-checkbox
            :model-value="item.selected"
            @change="cartStore.toggleSelect(item.id)"
          />
          <img
            :src="item.productImage"
            :alt="item.productName"
            class="w-20 h-20 object-cover rounded ml-4 cursor-pointer"
            @click="router.push(`/product/${item.productId}`)"
          />
          <div class="ml-4 flex-1">
            <p class="font-medium text-gray-800 cursor-pointer hover:text-red-600" @click="router.push(`/product/${item.productId}`)">
              {{ item.productName }}
            </p>
          </div>
          <span class="w-32 text-center font-semibold" style="color: #C41E3A;">¥{{ item.price }}</span>
          <div class="w-40 flex justify-center">
            <el-input-number
              :model-value="item.quantity"
              :min="1"
              :max="item.stock"
              size="small"
              @update:model-value="handleQuantityChange(item, $event)"
            />
          </div>
          <span class="w-32 text-center font-bold text-lg" style="color: #C41E3A;">
            ¥{{ (item.price * item.quantity).toFixed(2) }}
          </span>
          <div class="w-24 text-center">
            <el-button
              type="danger"
              text
              @click="handleRemove(item.id)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>

        <div class="flex items-center justify-between p-4 bg-gray-50">
          <div class="flex items-center">
            <el-checkbox :model-value="isAllSelected" @change="cartStore.toggleSelectAll">
              全选
            </el-checkbox>
            <el-button type="danger" text class="ml-4" @click="handleRemoveSelected">
              删除选中
            </el-button>
          </div>
          <div class="flex items-center">
            <span class="text-gray-600">
              已选 <span class="font-bold" style="color: #C41E3A;">{{ selectedCount }}</span> 件商品
            </span>
            <span class="ml-6 text-gray-600">
              合计: <span class="text-2xl font-bold" style="color: #C41E3A;">¥{{ totalPrice }}</span>
            </span>
            <el-button
              size="large"
              type="primary"
              class="ml-6"
              style="background-color: #C41E3A; border-color: #C41E3A;"
              @click="checkout"
            >
              去结算
            </el-button>
          </div>
        </div>
      </div>

      <div v-else class="bg-white rounded-lg shadow-md p-12 text-center">
        <el-empty description="购物车是空的">
          <el-button
            type="primary"
            style="background-color: #C41E3A; border-color: #C41E3A;"
            @click="router.push('/products')"
          >
            去逛逛
          </el-button>
        </el-empty>
      </div>
    </div>
  </div>
</template>
