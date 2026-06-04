import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页', requiresAuth: true }
      },
      {
        path: 'exercises',
        name: 'Exercises',
        component: () => import('@/views/ExerciseList.vue'),
        meta: { title: '训练动作', requiresAuth: true }
      },
      {
        path: 'training/:exerciseId',
        name: 'Training',
        component: () => import('@/views/Training.vue'),
        meta: { title: '训练中', requiresAuth: true }
      },
      {
        path: 'history',
        name: 'TrainingHistory',
        component: () => import('@/views/TrainingHistory.vue'),
        meta: { title: '训练记录', requiresAuth: true }
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/views/ReportList.vue'),
        meta: { title: '评估报告', requiresAuth: true }
      },
      {
        path: 'report/:id',
        name: 'ReportDetail',
        component: () => import('@/views/ReportDetail.vue'),
        meta: { title: '报告详情', requiresAuth: true }
      },
      {
        path: 'plan',
        name: 'TrainingPlan',
        component: () => import('@/views/TrainingPlan.vue'),
        meta: { title: '训练计划', requiresAuth: true }
      },
      {
        path: 'health',
        name: 'HealthData',
        component: () => import('@/views/HealthData.vue'),
        meta: { title: '健康数据', requiresAuth: true }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue'),
        meta: { title: '个人中心', requiresAuth: true }
      },
      {
        path: 'admin/users',
        name: 'UserManagement',
        component: () => import('@/views/admin/UserManagement.vue'),
        meta: { title: '用户管理', requiresAuth: true, roles: ['admin'] }
      },
      {
        path: 'admin/exercises',
        name: 'ExerciseManagement',
        component: () => import('@/views/admin/ExerciseManagement.vue'),
        meta: { title: '动作管理', requiresAuth: true, roles: ['admin', 'doctor'] }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 银发康复训练智能评估系统` : '银发康复训练智能评估系统'
  
  const userInfo = localStorage.getItem('userInfo')
  
  if (to.meta.requiresAuth && !userInfo) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else if (to.path === '/login' && userInfo) {
    next('/')
  } else {
    next()
  }
})

export default router
