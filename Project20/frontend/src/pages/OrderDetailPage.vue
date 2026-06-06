<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Order } from '@/api/orders'
import { getOrderDetail } from '@/api/orders'
import { Location, Goods, Wallet } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const orderId = computed(() => Number(route.params.id))
const loading = ref(false)

const order = ref<Order>({
  id: 1,
  orderNo: 'WC202401010001',
  userId: 1,
  totalAmount: 136,
  status: 'completed',
  items: [
    { id: 1, productId: 1, productName: '故宫文创书签套装', productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chinese%20palace%20bookmark%20set&image_size=square', price: 68, quantity: 2, subtotal: 136 },
  ],
  addressId: 1,
  addressDetail: '北京市朝阳区某某街道某某号',
  paymentMethod: 'alipay',
  paidAt: '2024-01-01 12:01:00',
  shippedAt: '2024-01-02 10:00:00',
  completedAt: '2024-01-05 14:30:00',
  createdAt: '2024-01-01 12:00:00',
})

const address = ref({
  name: '张三',
  phone: '138****8888',
  province: '北京市',
  city: '北京市',
  district: '朝阳区',
  detail: '某某街道某某号',
})

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: '#F59E0B' },
  paid: { text: '已支付', color: '#3B82F6' },
  shipped: { text: '已发货', color: '#8B5CF6' },
  completed: { text: '已完成', color: '#10B981' },
  cancelled: { text: '已取消', color: '#6B7280' },
}

const steps = [
  { title: '提交订单', status: order.value.status !== 'cancelled', time: order.value.createdAt },
  { title: '支付成功', status: ['paid', 'shipped', 'completed'].includes(order.value.status), time: order.value.paidAt },
  { title: '商品发货', status: ['shipped', 'completed'].includes(order.value.status), time: order.value.shippedAt },
  { title: '确认收货', status: order.value.status === 'completed', time: order.value.completedAt },
]

async function fetchOrder() {
  loading.value = true
  try {
    const res = await getOrderDetail(orderId.value)
    if (res.code === 200) {
      order.value = res.data
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchOrder()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">订单详情</h1>

      <div class="space-y-6" v-loading="loading">
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center justify-between mb-6">
            <div>
              <p class="text-sm text-gray-500">订单号: {{ order.orderNo }}</p>
              <p class="text-sm text-gray-500">下单时间: {{ order.createdAt }}</p>
            </div>
            <span class="text-xl font-bold" :style="{ color: statusMap[order.status].color }">
              {{ statusMap[order.status].text }}
            </span>
          </div>

          <el-steps :active="steps.filter(s => s.status).length" finish-status="success" simple>
            <el-step
              v-for="(step, index) in steps"
              :key="index"
              :title="step.title"
              :description="step.status && step.time ? step.time : ''"
              :status="step.status ? 'finish' : 'wait'"
            />
          </el-steps>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center">
            <el-icon class="mr-2" style="color: #C41E3A;"><Location /></el-icon>
            收货地址
          </h2>
          <div class="p-4 bg-gray-50 rounded-lg">
            <div class="flex items-center gap-4">
              <span class="font-semibold">{{ address.name }}</span>
              <span class="text-gray-500">{{ address.phone }}</span>
            </div>
            <p class="text-gray-600 mt-2">
              {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detail }}
            </p>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center">
            <el-icon class="mr-2" style="color: #C41E3A;"><Goods /></el-icon>
            商品信息
          </h2>
          <div
            v-for="(item, index) in order.items"
            :key="index"
            class="flex items-center py-4 border-b last:border-0"
          >
            <img
              :src="item.productImage"
              :alt="item.productName"
              class="w-20 h-20 object-cover rounded cursor-pointer"
              @click="router.push(`/product/${item.productId}`)"
            />
            <div class="ml-4 flex-1">
              <p class="font-medium text-gray-800 cursor-pointer hover:text-red-600" @click="router.push(`/product/${item.productId}`)">
                {{ item.productName }}
              </p>
              <p class="text-sm text-gray-400 mt-1">x{{ item.quantity }}</p>
            </div>
            <div class="text-right">
              <p class="font-semibold" style="color: #C41E3A;">¥{{ item.price.toFixed(2) }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center">
            <el-icon class="mr-2" style="color: #C41E3A;"><Wallet /></el-icon>
            订单金额
          </h2>
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-gray-600">商品金额</span>
              <span class="text-gray-800">¥{{ order.totalAmount.toFixed(2) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-600">运费</span>
              <span class="text-gray-800">包邮</span>
            </div>
            <div class="flex items-center justify-between pt-4 mt-2 border-t">
              <span class="text-xl font-semibold">实付金额</span>
              <span class="text-3xl font-bold" style="color: #C41E3A;">¥{{ order.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-lg font-semibold mb-4">支付方式</h2>
          <p class="text-gray-600">{{ order.paymentMethod === 'alipay' ? '支付宝' : order.paymentMethod === 'wechat' ? '微信支付' : '其他' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
