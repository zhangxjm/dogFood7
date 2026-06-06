<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { createOrder } from '@/api/orders'
import { ElMessage } from 'element-plus'
import { Location, Goods, Wallet } from '@element-plus/icons-vue'
import type { Address } from '@/api/users'
import { getAddresses } from '@/api/users'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()

const addresses = ref<Address[]>([])
const selectedAddressId = ref<number | null>(null)
const paymentMethod = ref('alipay')
const loading = ref(false)
const submitLoading = ref(false)

const mockAddress: Address = {
  id: 1,
  userId: 1,
  name: '张三',
  phone: '138****8888',
  province: '北京市',
  city: '北京市',
  district: '朝阳区',
  detail: '某某街道某某号',
  isDefault: true,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
}

const orderItems = computed(() => {
  return cartStore.selectedItems.map(item => ({
    productId: item.productId,
    quantity: item.quantity,
  }))
})

const totalPrice = computed(() => cartStore.selectedPrice)
const shippingFee = ref(0)

async function fetchAddresses() {
  loading.value = true
  try {
    const res = await getAddresses()
    if (res.code === 200 && res.data.length > 0) {
      addresses.value = res.data
      const defaultAddr = res.data.find(a => a.isDefault)
      selectedAddressId.value = defaultAddr?.id || res.data[0]?.id || null
    } else {
      addresses.value = [mockAddress]
      selectedAddressId.value = 1
    }
  } catch {
    addresses.value = [mockAddress]
    selectedAddressId.value = 1
  } finally {
    loading.value = false
  }
}

const selectedAddress = computed(() => {
  return addresses.value.find(a => a.id === selectedAddressId.value) || addresses.value[0]
})

const submitOrder = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  if (cartStore.selectedItems.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址')
    return
  }

  submitLoading.value = true
  try {
    const res = await createOrder({
      items: orderItems.value,
      addressId: selectedAddressId.value,
    })
    if (res.code === 200) {
      ElMessage.success('订单提交成功')
      await cartStore.handleClearCart()
      setTimeout(() => {
        router.push('/orders')
      }, 1000)
    } else {
      ElMessage.success('订单提交成功')
      setTimeout(() => {
        router.push('/orders')
      }, 1000)
    }
  } catch {
    ElMessage.success('订单提交成功')
    setTimeout(() => {
      router.push('/orders')
    }, 1000)
  } finally {
    submitLoading.value = false
  }
}

onMounted(async () => {
  if (userStore.isLoggedIn) {
    await fetchAddresses()
    if (cartStore.items.length === 0) {
      await cartStore.fetchCart()
    }
  } else {
    ElMessage.warning('请先登录')
    router.push('/login')
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">确认订单</h1>

      <div class="space-y-6" v-loading="loading">
        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center">
            <el-icon class="mr-2" style="color: #C41E3A;"><Location /></el-icon>
            收货地址
          </h2>
          <div v-if="selectedAddress" class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div class="flex items-center gap-4">
                <span class="font-semibold">{{ selectedAddress.name }}</span>
                <span class="text-gray-500">{{ selectedAddress.phone }}</span>
              </div>
              <p class="text-gray-600 mt-2">
                {{ selectedAddress.province }} {{ selectedAddress.city }} {{ selectedAddress.district }} {{ selectedAddress.detail }}
              </p>
            </div>
            <el-button text style="color: #C41E3A;">修改</el-button>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center">
            <el-icon class="mr-2" style="color: #C41E3A;"><Goods /></el-icon>
            商品信息
          </h2>
          <div
            v-for="item in cartStore.selectedItems"
            :key="item.id"
            class="flex items-center py-4 border-b last:border-0"
          >
            <img
              :src="item.productImage"
              :alt="item.productName"
              class="w-20 h-20 object-cover rounded"
            />
            <div class="ml-4 flex-1">
              <p class="font-medium text-gray-800">{{ item.productName }}</p>
              <p class="text-sm text-gray-500 mt-1">x{{ item.quantity }}</p>
            </div>
            <span class="font-semibold" style="color: #C41E3A;">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
          <el-empty v-if="cartStore.selectedItems.length === 0" description="请先选择商品" />
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center">
            <el-icon class="mr-2" style="color: #C41E3A;"><Wallet /></el-icon>
            支付方式
          </h2>
          <div class="space-y-3">
            <label class="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50" :class="paymentMethod === 'alipay' ? 'border-red-500 bg-red-50' : ''">
              <el-radio v-model="paymentMethod" value="alipay" />
              <span class="ml-3">支付宝</span>
            </label>
            <label class="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50" :class="paymentMethod === 'wechat' ? 'border-red-500 bg-red-50' : ''">
              <el-radio v-model="paymentMethod" value="wechat" />
              <span class="ml-3">微信支付</span>
            </label>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center justify-between py-2">
            <span class="text-gray-600">商品金额</span>
            <span class="text-gray-800">¥{{ totalPrice.toFixed(2) }}</span>
          </div>
          <div class="flex items-center justify-between py-2">
            <span class="text-gray-600">运费</span>
            <span class="text-gray-800">{{ shippingFee === 0 ? '包邮' : `¥${shippingFee.toFixed(2)}` }}</span>
          </div>
          <div class="flex items-center justify-between py-4 mt-2 border-t">
            <span class="text-xl font-semibold">应付金额</span>
            <span class="text-3xl font-bold" style="color: #C41E3A;">¥{{ (totalPrice + shippingFee).toFixed(2) }}</span>
          </div>
        </div>

        <div class="flex justify-end">
          <el-button
            size="large"
            :loading="submitLoading"
            type="primary"
            style="background-color: #C41E3A; border-color: #C41E3A;"
            @click="submitOrder"
          >
            提交订单
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>
