import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import MainLayout from '@/layouts/MainLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/pages/RegisterPage.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/pages/HomePage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('@/pages/ProductListPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'product/:id',
        name: 'product-detail',
        component: () => import('@/pages/ProductDetailPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'lives',
        name: 'lives',
        component: () => import('@/pages/LiveListPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'live/:id',
        name: 'live-room',
        component: () => import('@/pages/LiveRoomPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'cart',
        name: 'cart',
        component: () => import('@/pages/CartPage.vue'),
        meta: { requiresAuth: false },
      },
      {
        path: 'checkout',
        name: 'checkout',
        component: () => import('@/pages/CheckoutPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'orders',
        name: 'orders',
        component: () => import('@/pages/OrderListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'order/:id',
        name: 'order-detail',
        component: () => import('@/pages/OrderDetailPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('@/pages/ProfilePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'admin',
        name: 'admin',
        component: () => import('@/pages/AdminDashboard.vue'),
        meta: { requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'admin/products',
        name: 'admin-products',
        component: () => import('@/pages/AdminProducts.vue'),
        meta: { requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'admin/orders',
        name: 'admin-orders',
        component: () => import('@/pages/AdminOrders.vue'),
        meta: { requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'admin/lives',
        name: 'admin-lives',
        component: () => import('@/pages/AdminLives.vue'),
        meta: { requiresAuth: true, requiresAdmin: true },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

  if (userStore.token && !userStore.user) {
    await userStore.fetchProfile()
  }

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    next({
      path: '/login',
      query: { redirect: to.fullPath },
    })
    return
  }

  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    ElMessage.error('没有权限访问')
    next(from.path || '/')
    return
  }

  next()
})

export default router
