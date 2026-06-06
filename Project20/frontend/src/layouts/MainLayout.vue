<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { ShoppingCart, User, Setting, SwitchButton, Monitor, Goods, House } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const cartStore = useCartStore()

const activeMenu = ref('home')

const navItems = [
  { key: 'home', label: '首页', path: '/', icon: House },
  { key: 'products', label: '商品', path: '/products', icon: Goods },
  { key: 'lives', label: '直播', path: '/lives', icon: Monitor },
]

const updateActiveMenu = () => {
  const path = route.path
  if (path.startsWith('/products') || path.startsWith('/product/')) {
    activeMenu.value = 'products'
  } else if (path.startsWith('/lives') || path.startsWith('/live/')) {
    activeMenu.value = 'lives'
  } else {
    activeMenu.value = 'home'
  }
}

const handleLogout = async () => {
  await userStore.logout()
  router.push('/')
}

const handleCommand = (command: string) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'orders') {
    router.push('/orders')
  } else if (command === 'admin') {
    router.push('/admin')
  } else if (command === 'logout') {
    handleLogout()
  }
}

onMounted(() => {
  updateActiveMenu()
  if (userStore.isLoggedIn) {
    cartStore.fetchCart().catch(() => {})
  }
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <header class="bg-white shadow-md sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center gap-2 cursor-pointer" @click="router.push('/')">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center" style="background: linear-gradient(135deg, #C41E3A 0%, #8B1830 100%);">
              <span class="text-white font-bold text-lg" style="font-family: 'Noto Serif SC', serif;">文</span>
            </div>
            <span class="text-xl font-bold" style="color: #C41E3A; font-family: 'Noto Serif SC', serif;">文创雅集</span>
          </div>

          <nav class="hidden md:flex items-center gap-8">
            <router-link
              v-for="item in navItems"
              :key="item.key"
              :to="item.path"
              class="flex items-center gap-2 py-5 border-b-2 transition-colors"
              :class="activeMenu === item.key ? 'border-red-600' : 'border-transparent hover:text-red-600'"
              :style="activeMenu === item.key ? { color: '#C41E3A' } : { color: '#374151' }"
            >
              <el-icon><component :is="item.icon" /></el-icon>
              <span class="font-medium">{{ item.label }}</span>
            </router-link>
          </nav>

          <div class="flex items-center gap-4">
            <div
              class="relative p-2 cursor-pointer hover:bg-gray-100 rounded-full transition-colors"
              @click="router.push('/cart')"
            >
              <el-icon class="text-xl" style="color: #4B5563;"><ShoppingCart /></el-icon>
              <span v-if="cartStore.totalCount > 0" class="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs flex items-center justify-center text-white" style="background-color: #C41E3A;">{{ cartStore.totalCount }}</span>
            </div>

            <template v-if="userStore.isLoggedIn">
              <el-dropdown trigger="click" @command="handleCommand">
                <div class="flex items-center gap-2 cursor-pointer hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center" style="background-color: #C41E3A;">
                    <el-icon class="text-white text-sm"><User /></el-icon>
                  </div>
                  <span class="hidden sm:inline text-gray-700">{{ userStore.user?.username }}</span>
                  <el-icon class="text-gray-400 text-sm"><Setting /></el-icon>
                </div>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">
                      <el-icon class="mr-2"><User /></el-icon>
                      个人中心
                    </el-dropdown-item>
                    <el-dropdown-item command="orders">
                      <el-icon class="mr-2"><Goods /></el-icon>
                      我的订单
                    </el-dropdown-item>
                    <el-dropdown-item v-if="userStore.isAdmin" command="admin">
                      <el-icon class="mr-2"><Setting /></el-icon>
                      管理后台
                    </el-dropdown-item>
                    <el-dropdown-item divided command="logout">
                      <el-icon class="mr-2"><SwitchButton /></el-icon>
                      退出登录
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>

            <template v-else>
              <div class="flex items-center gap-2">
                <el-button
                  size="small"
                  @click="router.push('/login')"
                >
                  登录
                </el-button>
                <el-button
                  size="small"
                  type="primary"
                  style="background-color: #C41E3A; border-color: #C41E3A;"
                  @click="router.push('/register')"
                >
                  注册
                </el-button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="bg-gray-800 text-white py-12">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div class="flex items-center gap-2 mb-4">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center" style="background: linear-gradient(135deg, #C41E3A 0%, #8B1830 100%);">
                <span class="text-white font-bold text-lg" style="font-family: 'Noto Serif SC', serif;">文</span>
              </div>
              <span class="text-xl font-bold" style="font-family: 'Noto Serif SC', serif;">文创雅集</span>
            </div>
            <p class="text-gray-400 text-sm leading-relaxed">
              传承中华文化，品味东方美学。我们致力于将传统工艺与现代设计相结合，为您带来独具匠心的文创产品。
            </p>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-4" style="color: #D4AF37;">关于我们</h3>
            <ul class="space-y-2 text-gray-400 text-sm">
              <li class="hover:text-white cursor-pointer transition-colors">公司简介</li>
              <li class="hover:text-white cursor-pointer transition-colors">加入我们</li>
              <li class="hover:text-white cursor-pointer transition-colors">联系我们</li>
              <li class="hover:text-white cursor-pointer transition-colors">商务合作</li>
            </ul>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-4" style="color: #D4AF37;">帮助中心</h3>
            <ul class="space-y-2 text-gray-400 text-sm">
              <li class="hover:text-white cursor-pointer transition-colors">购物指南</li>
              <li class="hover:text-white cursor-pointer transition-colors">支付方式</li>
              <li class="hover:text-white cursor-pointer transition-colors">配送说明</li>
              <li class="hover:text-white cursor-pointer transition-colors">售后服务</li>
            </ul>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-4" style="color: #D4AF37;">关注我们</h3>
            <div class="flex gap-4">
              <div class="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 cursor-pointer transition-colors">
                <span class="text-xs">微信</span>
              </div>
              <div class="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 cursor-pointer transition-colors">
                <span class="text-xs">微博</span>
              </div>
              <div class="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 cursor-pointer transition-colors">
                <span class="text-xs">抖音</span>
              </div>
            </div>
            <p class="mt-4 text-gray-400 text-sm">客服热线: 400-888-8888</p>
          </div>
        </div>

        <div class="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400 text-sm">
          <p>© 2024 文创雅集 版权所有 | 京ICP备12345678号</p>
          <p class="mt-2">本网站展示的文创产品均为原创设计，侵权必究</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
