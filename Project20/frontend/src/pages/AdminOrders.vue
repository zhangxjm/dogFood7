<script setup lang="ts">
import { ref } from 'vue'
import { Search, View } from '@element-plus/icons-vue'
import type { Order } from '@/api/orders'
import { useRouter } from 'vue-router'

const router = useRouter()

const orders = ref<Order[]>([
  {
    id: 1,
    orderNo: 'WC202401010001',
    userId: 1,
    totalAmount: 136,
    status: 'completed',
    createdAt: '2024-01-01 12:00:00',
    items: [],
    addressId: 1,
  },
  {
    id: 2,
    orderNo: 'WC202401020002',
    userId: 2,
    totalAmount: 299,
    status: 'shipped',
    createdAt: '2024-01-02 15:30:00',
    items: [],
    addressId: 2,
  },
  {
    id: 3,
    orderNo: 'WC202401030003',
    userId: 3,
    totalAmount: 199,
    status: 'pending',
    createdAt: '2024-01-03 10:00:00',
    items: [],
    addressId: 3,
  },
])

const loading = ref(false)
const keyword = ref('')
const activeTab = ref('all')

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: '待支付', color: '#F59E0B' },
  paid: { text: '已支付', color: '#3B82F6' },
  shipped: { text: '已发货', color: '#8B5CF6' },
  completed: { text: '已完成', color: '#10B981' },
  cancelled: { text: '已取消', color: '#6B7280' },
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
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">订单管理</h1>

      <div class="bg-white rounded-lg shadow-md">
        <div class="p-4 border-b">
          <el-input
            v-model="keyword"
            placeholder="搜索订单号..."
            class="max-w-md"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="px-4">
          <el-tab-pane label="全部订单" name="all" />
          <el-tab-pane label="待支付" name="pending" />
          <el-tab-pane label="已支付" name="paid" />
          <el-tab-pane label="已发货" name="shipped" />
          <el-tab-pane label="已完成" name="completed" />
        </el-tabs>

        <div class="p-4">
          <el-table :data="filteredOrders" v-loading="loading" stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="orderNo" label="订单号" min-width="200" />
            <el-table-column prop="totalAmount" label="金额" width="120">
              <template #default="{ row }">
                <span style="color: #C41E3A;">¥{{ row.totalAmount.toFixed(2) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                <el-tag :style="{ backgroundColor: statusMap[row.status].color + '20', color: statusMap[row.status].color, borderColor: statusMap[row.status].color }">
                  {{ statusMap[row.status].text }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" min-width="180" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button size="small" type="primary" @click="goToDetail(row.id)">
                  <el-icon class="mr-1"><View /></el-icon>
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>
