<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Goods, UserFilled, Monitor, ShoppingCart, DataLine, Money } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const router = useRouter()
const userStore = useUserStore()

const stats = ref([
  { title: '总用户数', value: '12,345', change: '+12.5%', icon: UserFilled, color: '#3B82F6' },
  { title: '商品总数', value: '256', change: '+8.3%', icon: Goods, color: '#10B981' },
  { title: '直播场次', value: '89', change: '+23.1%', icon: Monitor, color: '#8B5CF6' },
  { title: '订单总数', value: '3,456', change: '+15.7%', icon: ShoppingCart, color: '#F59E0B' },
  { title: '总销售额', value: '¥567,890', change: '+18.2%', icon: Money, color: '#C41E3A' },
  { title: '转化率', value: '12.3%', change: '+2.1%', icon: DataLine, color: '#EC4899' },
])

const chartRef = ref<HTMLElement | null>(null)

const menuItems = [
  { title: '商品管理', path: '/admin/products', icon: Goods },
  { title: '订单管理', path: '/admin/orders', icon: ShoppingCart },
  { title: '直播管理', path: '/admin/lives', icon: Monitor },
]

onMounted(() => {
  if (chartRef.value) {
    const chart = echarts.init(chartRef.value)
    chart.setOption({
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['销售额', '订单量'],
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      },
      yAxis: [
        {
          type: 'value',
          name: '销售额(元)',
        },
        {
          type: 'value',
          name: '订单量',
        },
      ],
      series: [
        {
          name: '销售额',
          type: 'bar',
          data: [45000, 52000, 61000, 58000, 72000, 85000],
          itemStyle: {
            color: '#C41E3A',
          },
        },
        {
          name: '订单量',
          type: 'line',
          yAxisIndex: 1,
          data: [120, 145, 168, 156, 198, 235],
          itemStyle: {
            color: '#D4AF37',
          },
          lineStyle: {
            color: '#D4AF37',
          },
        },
      ],
    })
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-3xl font-bold text-gray-800">管理后台</h1>
        <div class="flex items-center gap-4">
          <span class="text-gray-600">欢迎, {{ userStore.username }}</span>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div
          v-for="stat in stats"
          :key="stat.title"
          class="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow"
        >
          <div class="flex items-center justify-between">
            <div
              class="w-12 h-12 rounded-lg flex items-center justify-center text-white"
              :style="{ backgroundColor: stat.color }"
            >
              <el-icon class="text-2xl"><component :is="stat.icon" /></el-icon>
            </div>
            <span class="text-green-500 text-sm font-medium">{{ stat.change }}</span>
          </div>
          <p class="text-2xl font-bold text-gray-800 mt-3">{{ stat.value }}</p>
          <p class="text-sm text-gray-500 mt-1">{{ stat.title }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div class="bg-white rounded-lg shadow-md p-4">
          <h3 class="text-lg font-semibold mb-4">快捷操作</h3>
          <div class="space-y-2">
            <div
              v-for="item in menuItems"
              :key="item.path"
              class="flex items-center p-3 rounded-lg cursor-pointer hover:bg-red-50 transition-colors group"
              @click="router.push(item.path)"
            >
              <el-icon class="text-gray-500 group-hover:text-red-600 transition-colors"><component :is="item.icon" /></el-icon>
              <span class="ml-3 text-gray-700 group-hover:text-red-600 transition-colors">{{ item.title }}</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <h3 class="text-lg font-semibold mb-4">销售数据统计</h3>
          <div ref="chartRef" class="h-80"></div>
        </div>
      </div>
    </div>
  </div>
</template>
