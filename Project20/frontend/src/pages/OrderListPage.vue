<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { Order } from '@/api/orders'
import { getOrders } from '@/api/orders'
import { ElMessage } from 'element-plus'

const router = useRouter()

const orders = ref<Order[]>([])
const loading = ref(false)

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: '#F59E0B' },
  paid: { text: '已支付', color: '#3B82F6' },
  shipped: { text: '已发货', color: '#8B5CF6' },
  completed: { text: '已完成', color: '#10B981' },
  cancelled: { text: '已取消', color: '#6B7280' },
}

const activeTab = ref('all')

const mockOrders: Order[] = [
  {
    id: 1,
    orderNo: 'WC202401010001',
    userId: 1,
    totalAmount: 136,
    status: 'completed',
    items: [
      { id: 1, productId: 1, productName: '故宫文创书签套装', productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20palace%20bookmark&image_size=square', price: 68, quantity: 2, subtotal: 136 },
    ],
    addressId: 1,
    addressDetail: '北京市朝阳区某某街道',
    paymentMethod: 'alipay',
    paidAt: '2024-01-01 12:01:00',
    shippedAt: '2024-01-02 10:00:00',
    completedAt: '2024-01-05 14:30:00',
    createdAt: '2024-01-01 12:00:00',
  },
  {
    id: 2,
    orderNo: 'WC202401020002',
    userId: 1,
    totalAmount: 299,
    status: 'shipped',
    items: [
      { id: 2, productId: 2, productName: '青花瓷茶具套装', productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20white%20porcelain%20tea%20set&image_size=square', price: 299, quantity: 1, subtotal: 299 },
    ],
    addressId: 1,
    addressDetail: '北京市朝阳区某某街道',
    paymentMethod: 'wechat',
    paidAt: '2024-01-02 15:31:00',
    shippedAt: '2024-01-03 09:00:00',
    createdAt: '2024-01-02 15:30:00',
  },
  {
    id: 3,
    orderNo: 'WC202401030003',
    userId: 1,
    totalAmount: 199,
    status: 'pending',
    items: [
      { id: 3, productId: 3, productName: '丝绸围巾', productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=silk%20scarf%20chinese%20style&image_size=square', price: 199, quantity: 1, subtotal: 199 },
    ],
    addressId: 1,
    addressDetail: '北京市朝阳区某某街道',
    createdAt: '2024-01-03 10:00:00',
  },
]

async function fetchOrders() {
  loading.value = true
  try {
    const res = await getOrders({})
    if (res.code === 200 && res.data.list.length > 0) {
      orders.value = res.data.list
    } else {
      orders.value = mockOrders
    }
  } catch {
    orders.value = mockOrders
  } finally {
    loading.value = false
  }
}

const filteredOrders = ref(orders.value)

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  if (tab === 'all') {
    filteredOrders.value = orders.value
  } else {
    filteredOrders.value = orders.value.filter(o => o.status === tab)
  }
}

const goToDetail = (id: number) => {
  router.push(`/order/${id}`)
}

const handlePay = async (order: Order) => {
  ElMessage.info('模拟支付成功')
  order.status = 'paid'
}

const handleConfirm = async (order: Order) => {
  ElMessage.info('已确认收货')
  order.status = 'completed'
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-5xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">我的订单</h1>

      <div class="bg-white rounded-lg shadow-md">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="全部订单" name="all" />
          <el-tab-pane label="待支付" name="pending" />
          <el-tab-pane label="已发货" name="shipped" />
          <el-tab-pane label="已完成" name="completed" />
        </el-tabs>

        <div class="p-4" v-loading="loading">
          <div
            v-for="order in filteredOrders"
            :key="order.id"
            class="border rounded-lg mb-4 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div class="flex items-center justify-between p-4 bg-gray-50 border-b">
              <div class="flex items-center gap-6">
                <span class="text-sm text-gray-500">订单号: {{ order.orderNo }}</span>
                <span class="text-sm text-gray-500">{{ order.createdAt }}</span>
              </div>
              <span class="font-semibold" :style="{ color: statusMap[order.status].color }">
                {{ statusMap[order.status].text }}
              </span>
            </div>

            <div class="p-4">
              <div
                v-for="(item, index) in order.items"
                :key="index"
                class="flex items-center py-3 last:pb-0"
              >
                <img
                  :src="item.productImage"
                  :alt="item.productName"
                  class="w-16 h-16 object-cover rounded cursor-pointer"
                  @click="router.push(`/product/${item.productId}`)"
                />
                <div class="ml-4 flex-1">
                  <p class="font-medium text-gray-800 cursor-pointer hover:text-red-600" @click="goToDetail(order.id)">
                    {{ item.productName }}
                  </p>
                  <p class="text-sm text-gray-500 mt-1">x{{ item.quantity }}</p>
                </div>
                <span class="font-semibold" style="color: #C41E3A;">¥{{ item.subtotal.toFixed(2) }}</span>
              </div>
            </div>

            <div class="flex items-center justify-between p-4 bg-gray-50 border-t">
              <div class="flex items-center gap-2">
                <span class="text-gray-600">共 {{ order.items.reduce((sum, i) => sum + i.quantity, 0) }} 件商品</span>
                <span class="text-gray-600">合计:</span>
                <span class="text-xl font-bold" style="color: #C41E3A;">¥{{ order.totalAmount.toFixed(2) }}</span>
              </div>
              <div class="flex gap-2">
                <el-button
                  v-if="order.status === 'pending'"
                  size="small"
                  type="primary"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                  @click="handlePay(order)"
                >
                  立即支付
                </el-button>
                <el-button
                  v-if="order.status === 'shipped'"
                  size="small"
                  type="primary"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                  @click="handleConfirm(order)"
                >
                  确认收货
                </el-button>
                <el-button size="small" @click="goToDetail(order.id)">查看详情</el-button>
              </div>
            </div>
          </div>

          <el-empty v-if="filteredOrders.length === 0" description="暂无订单" />
        </div>
      </div>
    </div>
  </div>
</template>
