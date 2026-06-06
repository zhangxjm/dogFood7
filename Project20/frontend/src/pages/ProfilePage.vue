<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { User, ShoppingBag, Location, Setting, Star, Wallet, Message } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const menuItems = [
  { icon: ShoppingBag, title: '我的订单', path: '/orders' },
  { icon: Star, title: '我的收藏', path: '/favorites' },
  { icon: Location, title: '收货地址', path: '/addresses' },
  { icon: Wallet, title: '我的钱包', path: '/wallet' },
  { icon: Message, title: '消息中心', path: '/messages' },
  { icon: Setting, title: '账户设置', path: '/settings' },
]

const orderStats = [
  { title: '待支付', count: 1, status: 'pending' },
  { title: '待发货', count: 0, status: 'paid' },
  { title: '待收货', count: 1, status: 'shipped' },
  { title: '待评价', count: 0, status: 'completed' },
]

const handleLogout = () => {
  userStore.logout()
  router.push('/')
}

onMounted(async () => {
  if (userStore.isLoggedIn && !userStore.userInfo) {
    await userStore.fetchProfile()
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-5xl mx-auto px-4">
      <div class="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        <div class="p-6" style="background: linear-gradient(135deg, #C41E3A 0%, #8B1830 100%);">
          <div class="flex items-center text-white">
            <div class="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
              <img v-if="userStore.avatar" :src="userStore.avatar" class="w-full h-full object-cover" />
              <el-icon v-else class="text-4xl"><User /></el-icon>
            </div>
            <div class="ml-6">
              <h2 class="text-2xl font-bold">{{ userStore.username || '用户' }}</h2>
              <p class="mt-1 opacity-90">{{ userStore.userInfo?.email || '未设置邮箱' }}</p>
              <div class="flex items-center mt-2">
                <span class="px-3 py-1 bg-white/20 rounded-full text-sm">
                  {{ userStore.isAdmin ? '管理员' : '普通用户' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6">
          <div class="grid grid-cols-4 gap-4">
            <div
              v-for="stat in orderStats"
              :key="stat.status"
              class="text-center p-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              @click="router.push('/orders')"
            >
              <p class="text-2xl font-bold" style="color: #C41E3A;">{{ stat.count }}</p>
              <p class="text-sm text-gray-600 mt-1">{{ stat.title }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div class="bg-white rounded-lg shadow-md p-4">
          <div class="space-y-1">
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

          <div v-if="userStore.isAdmin" class="mt-4 pt-4 border-t">
            <div
              class="flex items-center p-3 rounded-lg cursor-pointer hover:bg-red-50 transition-colors group"
              @click="router.push('/admin')"
            >
              <el-icon class="text-gray-500 group-hover:text-red-600 transition-colors"><Setting /></el-icon>
              <span class="ml-3 text-gray-700 group-hover:text-red-600 transition-colors">管理后台</span>
            </div>
          </div>

          <div class="mt-4 pt-4 border-t">
            <button
              class="w-full flex items-center p-3 rounded-lg cursor-pointer hover:bg-red-50 transition-colors text-red-600"
              @click="handleLogout"
            >
              <el-icon><User /></el-icon>
              <span class="ml-3">退出登录</span>
            </button>
          </div>
        </div>

        <div class="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
          <h3 class="text-lg font-semibold mb-4">账户信息</h3>
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="p-4 bg-gray-50 rounded-lg">
                <p class="text-sm text-gray-500">用户名</p>
                <p class="font-medium mt-1">{{ userStore.username || '-' }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg">
                <p class="text-sm text-gray-500">邮箱</p>
                <p class="font-medium mt-1">{{ userStore.userInfo?.email || '-' }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg">
                <p class="text-sm text-gray-500">注册时间</p>
                <p class="font-medium mt-1">{{ userStore.userInfo?.createdAt || '-' }}</p>
              </div>
              <div class="p-4 bg-gray-50 rounded-lg">
                <p class="text-sm text-gray-500">用户角色</p>
                <p class="font-medium mt-1">{{ userStore.isAdmin ? '管理员' : '普通用户' }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
