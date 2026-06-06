<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { User, Lock, Message } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const form = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const loading = ref(false)

const handleRegister = async () => {
  if (!form.value.username || !form.value.email || !form.value.password || !form.value.confirmPassword) {
    ElMessage.warning('请填写完整信息')
    return
  }
  if (form.value.password !== form.value.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }
  if (form.value.password.length < 6) {
    ElMessage.warning('密码长度至少6位')
    return
  }

  loading.value = true
  const success = await userStore.register({
    username: form.value.username,
    email: form.value.email,
    password: form.value.password,
  })
  loading.value = false
  if (success) {
    router.push('/')
  }
}

onMounted(() => {
  if (userStore.isLoggedIn) {
    router.push('/')
  }
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center" style="background: linear-gradient(135deg, #C41E3A 0%, #8B1830 50%, #6B1226 100%);">
    <div class="absolute inset-0 opacity-10 auth-pattern-bg"></div>
    
    <div class="relative bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style="background: linear-gradient(135deg, #C41E3A 0%, #8B1830 100%);">
          <span class="text-2xl font-bold text-white" style="font-family: 'Noto Serif SC', serif;">文</span>
        </div>
        <h1 class="text-3xl font-bold text-gray-800" style="font-family: 'Noto Serif SC', serif;">文创雅集</h1>
        <p class="text-gray-500 mt-2">创建新账户，开启文化之旅</p>
      </div>

      <el-form @submit.prevent="handleRegister" class="space-y-5">
        <el-form-item>
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            size="large"
            :prefix-icon="User"
          />
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="form.email"
            type="email"
            placeholder="请输入邮箱"
            size="large"
            :prefix-icon="Message"
          />
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码（至少6位）"
            size="large"
            :prefix-icon="Lock"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="form.confirmPassword"
            type="password"
            placeholder="请确认密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            @keyup.enter="handleRegister"
          />
        </el-form-item>

        <el-button
          type="primary"
          size="large"
          class="w-full h-12 text-lg font-medium"
          :loading="loading"
          style="background: linear-gradient(135deg, #C41E3A 0%, #8B1830 100%); border: none;"
          @click="handleRegister"
        >
          注册
        </el-button>
      </el-form>

      <div class="mt-6 text-center">
        <p class="text-gray-500">
          已有账户？
          <router-link to="/login" class="font-medium hover:underline" style="color: #C41E3A;">
            立即登录
          </router-link>
        </p>
      </div>

      <div class="mt-6 pt-6 border-t border-gray-100">
        <p class="text-center text-xs text-gray-400">
          注册即表示您同意<a href="#" class="hover:underline" style="color: #C41E3A;">《用户协议》</a>和<a href="#" class="hover:underline" style="color: #C41E3A;">《隐私政策》</a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-pattern-bg {
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23D4AF37' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
</style>
