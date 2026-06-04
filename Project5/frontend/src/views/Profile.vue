<template>
  <div class="profile">
    <div class="page-header">
      <h1 class="page-title">个人中心</h1>
    </div>

    <div v-loading="loading" class="grid-2">
      <div class="card profile-card">
        <div class="card-title">基本信息</div>
        
        <div class="avatar-section">
          <div class="avatar-circle" style="width: 100px; height: 100px; font-size: 36px;">
            {{ userInfo?.realName?.charAt(0) || '用' }}
          </div>
          <div class="user-basic">
            <h2 class="user-name">{{ userInfo?.realName || '未设置' }}</h2>
            <p class="user-role">
              <el-tag :type="getRoleType(userInfo?.role)">
                {{ getRoleText(userInfo?.role) }}
              </el-tag>
            </p>
          </div>
        </div>

        <el-descriptions :column="1" border class="info-list">
          <el-descriptions-item label="用户名">
            {{ userInfo?.username || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="年龄">
            {{ userInfo?.age || '--' }} 岁
          </el-descriptions-item>
          <el-descriptions-item label="性别">
            {{ userInfo?.gender || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="联系电话">
            {{ userInfo?.phone || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="电子邮箱">
            {{ userInfo?.email || '--' }}
          </el-descriptions-item>
          <el-descriptions-item label="注册时间">
            {{ formatDate(userInfo?.createTime) }}
          </el-descriptions-item>
        </el-descriptions>

        <div class="action-bar">
          <el-button type="primary" @click="showEditDialog">
            <el-icon><Edit /></el-icon>
            编辑信息
          </el-button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">账户安全</div>
        
        <div class="security-list">
          <div class="security-item">
            <div class="security-icon primary">
              <el-icon :size="24"><Lock /></el-icon>
            </div>
            <div class="security-info">
              <div class="security-name">登录密码</div>
              <div class="security-desc">建议定期更换密码，确保账户安全</div>
            </div>
            <el-button type="primary" link @click="showPasswordDialog">
              修改密码
            </el-button>
          </div>

          <div class="security-item">
            <div class="security-icon success">
              <el-icon :size="24"><Phone /></el-icon>
            </div>
            <div class="security-info">
              <div class="security-name">绑定手机</div>
              <div class="security-desc">
                已绑定：{{ maskPhone(userInfo?.phone) }}
              </div>
            </div>
            <el-button type="primary" link @click="showPhoneDialog">
              修改
            </el-button>
          </div>

          <div class="security-item">
            <div class="security-icon warning">
              <el-icon :size="24"><Bell /></el-icon>
            </div>
            <div class="security-info">
              <div class="security-name">消息通知</div>
              <div class="security-desc">接收训练提醒和健康预警通知</div>
            </div>
            <el-switch v-model="notificationEnabled" />
          </div>

          <div class="security-item">
            <div class="security-icon danger">
              <el-icon :size="24"><Warning /></el-icon>
            </div>
            <div class="security-info">
              <div class="security-name">注销账户</div>
              <div class="security-desc">注销后所有数据将无法恢复，请谨慎操作</div>
            </div>
            <el-button type="danger" link @click="handleLogout">
              退出登录
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="editDialogVisible" title="编辑个人信息" width="500px">
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="100px"
      >
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="editForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>

        <el-form-item label="年龄" prop="age">
          <el-input-number 
            v-model="editForm.age" 
            :min="1" 
            :max="120" 
            placeholder="请输入年龄"
            style="width: 100%;"
          />
        </el-form-item>

        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="editForm.gender">
            <el-radio value="男">男</el-radio>
            <el-radio value="女">女</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="editForm.phone" placeholder="请输入联系电话" />
        </el-form-item>

        <el-form-item label="电子邮箱" prop="email">
          <el-input v-model="editForm.email" placeholder="请输入电子邮箱" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleEditSubmit">
          保存
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="500px">
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input 
            v-model="passwordForm.oldPassword" 
            type="password" 
            placeholder="请输入原密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input 
            v-model="passwordForm.newPassword" 
            type="password" 
            placeholder="请输入新密码（至少6位）"
            show-password
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input 
            v-model="passwordForm.confirmPassword" 
            type="password" 
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handlePasswordSubmit">
          确认修改
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="phoneDialogVisible" title="修改手机号" width="500px">
      <el-form
        ref="phoneFormRef"
        :model="phoneForm"
        :rules="phoneRules"
        label-width="100px"
      >
        <el-form-item label="新手机号" prop="newPhone">
          <el-input v-model="phoneForm.newPhone" placeholder="请输入新手机号" />
        </el-form-item>

        <el-form-item label="验证码" prop="code">
          <div style="display: flex; gap: 12px;">
            <el-input v-model="phoneForm.code" placeholder="请输入验证码" style="flex: 1;" />
            <el-button 
              :disabled="countdown > 0" 
              @click="sendCode"
            >
              {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="phoneDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handlePhoneSubmit">
          确认修改
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Lock, Phone, Bell, Warning } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getUserInfo, updateUserInfo, changePassword, logout } from '@/api/auth'
import { useUserStore } from '@/store/user'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const submitting = ref(false)
const editDialogVisible = ref(false)
const passwordDialogVisible = ref(false)
const phoneDialogVisible = ref(false)
const editFormRef = ref(null)
const passwordFormRef = ref(null)
const phoneFormRef = ref(null)
const countdown = ref(0)
const notificationEnabled = ref(true)

const userInfo = computed(() => userStore.userInfo)

const editForm = reactive({
  realName: '',
  age: null,
  gender: '',
  phone: '',
  email: ''
})

const editRules = {
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const phoneForm = reactive({
  newPhone: '',
  code: ''
})

const phoneRules = {
  newPhone: [
    { required: true, message: '请输入新手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

function formatDate(date) {
  if (!date) return '--'
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

function getRoleType(role) {
  const types = {
    admin: 'danger',
    doctor: 'primary',
    user: 'success'
  }
  return types[role] || 'info'
}

function getRoleText(role) {
  const texts = {
    admin: '管理员',
    doctor: '康复医师',
    user: '老年用户'
  }
  return texts[role] || '未知'
}

function maskPhone(phone) {
  if (!phone) return '未绑定'
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

function showEditDialog() {
  editForm.realName = userInfo.value?.realName || ''
  editForm.age = userInfo.value?.age || null
  editForm.gender = userInfo.value?.gender || ''
  editForm.phone = userInfo.value?.phone || ''
  editForm.email = userInfo.value?.email || ''
  editDialogVisible.value = true
}

function showPasswordDialog() {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordFormRef.value?.resetFields()
  passwordDialogVisible.value = true
}

function showPhoneDialog() {
  phoneForm.newPhone = ''
  phoneForm.code = ''
  phoneFormRef.value?.resetFields()
  phoneDialogVisible.value = true
}

async function handleEditSubmit() {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    submitting.value = true
    
    await updateUserInfo({
      id: userInfo.value.id,
      ...editForm
    })
    
    userStore.updateUser(editForm)
    ElMessage.success('信息修改成功')
    editDialogVisible.value = false
  } catch (e) {
    console.error('Failed to update user info:', e)
  } finally {
    submitting.value = false
  }
}

async function handlePasswordSubmit() {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    submitting.value = true
    
    await changePassword({
      userId: userInfo.value.id,
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    
    ElMessage.success('密码修改成功，请重新登录')
    passwordDialogVisible.value = false
    handleLogout()
  } catch (e) {
    console.error('Failed to change password:', e)
  } finally {
    submitting.value = false
  }
}

function sendCode() {
  if (!phoneForm.newPhone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
  
  ElMessage.success('验证码已发送')
}

async function handlePhoneSubmit() {
  if (!phoneFormRef.value) return
  
  try {
    await phoneFormRef.value.validate()
    submitting.value = true
    
    await updateUserInfo({
      id: userInfo.value.id,
      phone: phoneForm.newPhone
    })
    
    userStore.updateUser({ phone: phoneForm.newPhone })
    ElMessage.success('手机号修改成功')
    phoneDialogVisible.value = false
  } catch (e) {
    console.error('Failed to update phone:', e)
  } finally {
    submitting.value = false
  }
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      type: 'warning'
    })
    
    try {
      await logout()
    } catch (e) {}
    
    userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch (e) {
    if (e !== 'cancel') {
      console.error('Failed to logout:', e)
    }
  }
}

async function fetchUserInfo() {
  loading.value = true
  try {
    const data = await getUserInfo(userInfo.value.id)
    userStore.updateUser(data)
  } catch (e) {
    console.error('Failed to fetch user info:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<style scoped lang="scss">
.profile {
  .profile-card {
    .avatar-section {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 24px;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      color: #fff;
      
      .user-basic {
        .user-name {
          font-size: 24px;
          font-weight: 600;
          margin: 0 0 8px;
        }
        
        .user-role {
          margin: 0;
        }
      }
    }
    
    .info-list {
      margin-bottom: 20px;
      
      :deep(.el-descriptions__label) {
        width: 100px;
        font-weight: 500;
      }
    }
    
    .action-bar {
      text-align: right;
    }
  }
  
  .security-list {
    .security-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: #f5f7fa;
      border-radius: 8px;
      margin-bottom: 12px;
      transition: all 0.3s ease;
      
      &:hover {
        background: #ecf5ff;
      }
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .security-icon {
        width: 48px;
        height: 48px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        flex-shrink: 0;
        
        &.primary { background: linear-gradient(135deg, #667eea, #764ba2); }
        &.success { background: linear-gradient(135deg, #11998e, #38ef7d); }
        &.warning { background: linear-gradient(135deg, #f093fb, #f5576c); }
        &.danger { background: linear-gradient(135deg, #fa709a, #fee140); }
      }
      
      .security-info {
        flex: 1;
        
        .security-name {
          font-size: 15px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 4px;
        }
        
        .security-desc {
          font-size: 13px;
          color: #909399;
          margin: 0;
        }
      }
    }
  }
}
</style>
